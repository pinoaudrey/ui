"use client"

// Opted out of React Compiler with the rest of the grid (see data-grid.tsx).
"use no memo"

import {
  Fragment,
  memo,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import type { CSSProperties, ReactNode, RefObject } from "react"
import {
  getDataGridHeaderSpans,
  useDataGrid,
} from "@/components/reui/data-grid/data-grid"
import type {
  DataGridFeatures,
  DataGridTableInstance,
} from "@/components/reui/data-grid/data-grid"
import {
  DataGridTableBase,
  DataGridTableBody,
  DataGridTableBodyRow,
  DataGridTableBodyRowCell,
  DataGridTableBodyRowExpandded,
  DataGridTableBodyRowSkeleton,
  DataGridTableBodyRowSkeletonCell,
  DataGridTableEmpty,
  DataGridTableFillBodyCell,
  DataGridTableFillHeadCell,
  DataGridTableFoot,
  DataGridTableHead,
  DataGridTableHeadRow,
  DataGridTableHeadRowCell,
  DataGridTableHeadRowCellResize,
  DataGridTableRowSpacer,
  DataGridTableViewport,
  getDataGridHeadCellResizeHeader,
  getDataGridHeadCellSizeVar,
  getDataGridTableMergedHeaderGroups,
  renderDataGridTableHeadCellContent,
} from "@/components/reui/data-grid/data-grid-table"
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useDndMonitor,
  useSensor,
  useSensors,
  type DndContextProps,
  type DragEndEvent,
  type KeyboardSensorProps,
  type Modifier,
} from "@dnd-kit/core"
import {
  horizontalListSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { flexRender } from "@tanstack/react-table"
import type { Cell, Column, Header, Row } from "@tanstack/react-table"

import { Button } from "@/components/ui/button"
import { GripVerticalIcon } from "lucide-react"

function DataGridTableDndHeader<TData extends object>({
  header,
  coveredHeaders = [],
}: {
  header: Header<DataGridFeatures, TData, unknown>
  /** Headers this cell spans through meta.headerColSpan. */
  coveredHeaders?: Header<DataGridFeatures, TData, unknown>[]
}) {
  const { i18n, props } = useDataGrid()
  const { column } = header

  // Pinning decides where a pinned column renders whatever columnOrder says,
  // so dragging one could only rewrite hidden order. It gets no grip and is
  // neither a drag source nor a drop target. Neither is a group cell: its
  // id is not in columnOrder, which holds leaves only.
  const isPinned = !!column.getIsPinned()
  const isGroup = column.columns.length > 0
  // A span is no drag source: a drop moves one leaf, never its covered ones.
  const isSpan = coveredHeaders.length > 0
  const canOrder =
    (column.columnDef as { enableColumnOrdering?: boolean })
      .enableColumnOrdering !== false &&
    !isPinned &&
    !isGroup &&
    !isSpan

  const {
    attributes,
    isDragging,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({
    id: header.column.id,
    disabled: isPinned || isGroup || isSpan,
  })
  const resizeHeader = getDataGridHeadCellResizeHeader(header, coveredHeaders)

  // This style spreads after getPinningStyles, so a sticky pinned cell must
  // not take the drag keys: relative and z-index 0 would unstick it and sink
  // it under the centre cells. Omitted, not undefined, which would still win.
  const isSticky =
    !!props.tableLayout?.columnsPinnable && column.getCanPin() && isPinned

  const style: CSSProperties = {
    opacity: isDragging ? 0.8 : 1,
    ...(!isSticky && {
      position: "relative",
      transform: CSS.Translate.toString(transform),
      zIndex: isDragging ? 1 : 0,
    }),
    transition,
    cursor: isDragging ? "grabbing" : undefined,
    whiteSpace: "nowrap",
    width: props.tableLayout?.columnsResizable
      ? getDataGridHeadCellSizeVar(header, coveredHeaders)
      : coveredHeaders.reduce(
          (sum, covered) => sum + covered.column.getSize(),
          header.column.getSize()
        ),
  }

  return (
    <DataGridTableHeadRowCell
      header={header}
      coveredHeaders={coveredHeaders}
      dndStyle={style}
      dndRef={setNodeRef}
    >
      <div className="flex items-center justify-start gap-0.5">
        {canOrder && (
          <Button
            size="icon-sm"
            variant="ghost"
            className={`-ms-2 size-6 ${isDragging ? "cursor-grabbing" : "cursor-grab active:cursor-grabbing"}`}
            {...attributes}
            {...listeners}
            aria-label={i18n.labels.dragToReorder}
          >
            <GripVerticalIcon className="opacity-60 hover:opacity-100" aria-hidden="true" />
          </Button>
        )}
        <div className="grow">{renderDataGridTableHeadCellContent(header)}</div>
        {props.tableLayout?.columnsResizable &&
          resizeHeader.column.getCanResize() && (
            <DataGridTableHeadRowCellResize header={resizeHeader} />
          )}
      </div>
    </DataGridTableHeadRowCell>
  )
}

/** A column's mounted body cells, and the drag styles they carry right now. */
type DataGridDndColumn = {
  cells: Set<HTMLTableCellElement>
  dragStyle: Partial<CSSStyleDeclaration> | null
}

type DataGridDndColumns = Map<string, DataGridDndColumn>

function getDataGridDndColumn(columns: DataGridDndColumns, id: string) {
  let entry = columns.get(id)
  if (!entry) columns.set(id, (entry = { cells: new Set(), dragStyle: null }))
  return entry
}

/**
 * The one sortable behind all body cells of a column. It writes the drag
 * styles onto the cells itself: a sortable in every cell re-rendered the whole
 * body at pick-up and at every change of drop target. Not the header's
 * sortable, because a leaf covered by a header span has no header cell.
 */
function DataGridTableDndColumn<TData extends object>({
  column,
  dndColumns,
}: {
  column: Column<DataGridFeatures, TData, unknown>
  dndColumns: DataGridDndColumns
}) {
  const { props } = useDataGrid()
  const isPinned = !!column.getIsPinned()
  const { isDragging, setNodeRef, transform, transition } = useSortable({
    id: column.id,
    disabled: isPinned,
  })

  // Same rule as the header: a sticky pinned cell keeps its pinning styles.
  const isSticky =
    !!props.tableLayout?.columnsPinnable && column.getCanPin() && isPinned
  // Pick-up gives every column a zero offset. Written out, it would start a
  // transition, and a layer, on every cell of the table.
  const offset =
    !isSticky && transform && (transform.x !== 0 || transform.y !== 0)
      ? (CSS.Translate.toString(transform) ?? "")
      : ""

  // dnd-kit measures one node per column. Rows come and go, so look again
  // after every render of the body.
  useLayoutEffect(() => {
    const { cells } = getDataGridDndColumn(dndColumns, column.id)
    setNodeRef([...cells].at(-1) ?? null)
  })

  useLayoutEffect(() => {
    const entry = getDataGridDndColumn(dndColumns, column.id)
    const isResting = !isDragging && !offset
    if (isResting && !entry.dragStyle) return
    const dragStyle: Partial<CSSStyleDeclaration> = {
      opacity: isDragging ? "0.8" : "1",
      ...(!isSticky && { transform: offset, zIndex: isDragging ? "1" : "0" }),
      transition: transition ?? "",
      cursor: isDragging ? "grabbing" : "",
    }
    for (const cell of entry.cells) Object.assign(cell.style, dragStyle)
    entry.dragStyle = isResting && !transition ? null : dragStyle
  }, [dndColumns, column.id, isDragging, isSticky, offset, transition])

  return null
}

function DataGridTableDndCell<TData extends object>({
  cell,
  dndColumns,
}: {
  cell: Cell<DataGridFeatures, TData, unknown>
  dndColumns: DataGridDndColumns
}) {
  const { props } = useDataGrid()
  const { column } = cell

  // Same rule as the header: a sticky pinned cell keeps its pinning styles.
  const isSticky =
    !!props.tableLayout?.columnsPinnable &&
    column.getCanPin() &&
    !!column.getIsPinned()

  const cellRef = useCallback(
    (node: HTMLTableCellElement | null) => {
      if (!node) return
      const { cells, dragStyle } = getDataGridDndColumn(dndColumns, column.id)
      cells.add(node)
      // A row that mounts during a drag joins its column where it is.
      if (dragStyle && !isSticky) Object.assign(node.style, dragStyle)
      return () => {
        cells.delete(node)
      }
    },
    [dndColumns, column.id, isSticky]
  )

  // The resting values. They stay the same during a drag, so a re-render does
  // not write them over the drag styles DataGridTableDndColumn put on the node.
  const style: CSSProperties = {
    opacity: 1,
    ...(!isSticky && { position: "relative", zIndex: 0 }),
    width: props.tableLayout?.columnsResizable
      ? `calc(var(--col-${column.id}-size) * 1px)`
      : column.getSize(),
  }

  return (
    <DataGridTableBodyRowCell cell={cell} dndStyle={style} dndRef={cellRef}>
      {flexRender(column.columnDef.cell, cell.getContext())}
    </DataGridTableBodyRowCell>
  )
}

function DataGridTableDndBodyRows<TData extends object>({
  table,
}: {
  table: DataGridTableInstance<TData>
}) {
  const [dndColumns] = useState<DataGridDndColumns>(() => new Map())
  const { isLoading, props } = useDataGrid()
  const pagination = table.state.pagination

  if (props.loadingMode === "skeleton" && isLoading && pagination?.pageSize) {
    return (
      <>
        {Array.from({ length: pagination.pageSize }).map((_, rowIndex) => (
          <DataGridTableBodyRowSkeleton key={rowIndex}>
            {[
              ...[
                ...table.getStartVisibleLeafColumns(),
                ...table.getCenterVisibleLeafColumns(),
              ].map((column) => (
                <DataGridTableBodyRowSkeletonCell
                  column={column}
                  key={column.id}
                >
                  {column.columnDef.meta?.skeleton}
                </DataGridTableBodyRowSkeletonCell>
              )),
              <DataGridTableFillBodyCell key="__data-grid-fill" />,
              ...table.getEndVisibleLeafColumns().map((column) => (
                <DataGridTableBodyRowSkeletonCell
                  column={column}
                  key={column.id}
                >
                  {column.columnDef.meta?.skeleton}
                </DataGridTableBodyRowSkeletonCell>
              )),
            ]}
          </DataGridTableBodyRowSkeleton>
        ))}
      </>
    )
  }

  if (!table.getRowModel().rows.length) return <DataGridTableEmpty />

  return (
    <>
      {table.getRowModel().rows.map((row: Row<DataGridFeatures, TData>) => {
        return (
          <Fragment key={row.id}>
            <DataGridTableBodyRow row={row}>
              {/* One keyed list with the fill in the middle, as in the
                  head row below. */}
              {[
                ...[
                  ...row.getStartVisibleCells(),
                  ...row.getCenterVisibleCells(),
                ].map((cell: Cell<DataGridFeatures, TData, unknown>) => (
                  <DataGridTableDndCell
                    cell={cell}
                    dndColumns={dndColumns}
                    key={cell.id}
                  />
                )),
                <DataGridTableFillBodyCell key="__data-grid-fill" />,
                ...row
                  .getEndVisibleCells()
                  .map((cell: Cell<DataGridFeatures, TData, unknown>) => (
                    <DataGridTableDndCell
                      cell={cell}
                      dndColumns={dndColumns}
                      key={cell.id}
                    />
                  )),
              ]}
            </DataGridTableBodyRow>
            {row.getIsExpanded() && <DataGridTableBodyRowExpandded row={row} />}
          </Fragment>
        )
      })}
      {/* After the rows, so its effects find their cells mounted. */}
      <SortableContext
        items={table.state.columnOrder}
        strategy={horizontalListSortingStrategy}
      >
        {[
          ...table.getStartVisibleLeafColumns(),
          ...table.getCenterVisibleLeafColumns(),
          ...table.getEndVisibleLeafColumns(),
        ].map((column) => (
          <DataGridTableDndColumn
            column={column}
            dndColumns={dndColumns}
            key={column.id}
          />
        ))}
      </SortableContext>
    </>
  )
}

/**
 * Memoized body rows: skip re-renders during active column resize.
 * Column widths update via CSS variables on the <table> element,
 * so the browser handles width changes without React re-renders.
 */
const MemoizedDataGridTableDndBodyRows = memo(
  DataGridTableDndBodyRows,
  (_prev, next) => !!next.table.state.columnResizing?.isResizingColumn
) as typeof DataGridTableDndBodyRows

// dnd-kit's KeyboardSensor scrolls instead of moving when the target sits
// past the middle of a scroller, and assumes scrollLeft runs 0 to max. RTL
// runs -max to 0, so from the start edge ArrowRight became a scrollTo that
// clamps to 0 and swallowed the keypress. The sensor gets an LTR-shaped view
// of RTL scrollers, scrolled instantly: a smooth scroll drops a key pressed
// before it settles. The document scroller and the coordinate getter's copy
// stay real elements: both are matched by identity inside dnd-kit.
function toLtrScrollView(element: Element): Element {
  if (
    element === element.ownerDocument.scrollingElement ||
    getComputedStyle(element).direction !== "rtl"
  ) {
    return element
  }
  const offset = () => element.scrollWidth - element.clientWidth
  return new Proxy(element, {
    get(target, key) {
      if (key === "scrollLeft") return target.scrollLeft + offset()
      if (key === "scrollTo") {
        return (options: ScrollToOptions) =>
          target.scrollTo(
            options.left === undefined
              ? options
              : {
                  ...options,
                  left: options.left - offset(),
                  behavior: "instant",
                }
          )
      }
      const value = Reflect.get(target, key)
      return typeof value === "function" ? value.bind(target) : value
    },
  })
}

/** A drop on a span's leaves targets its far edge, after its last leaf moving
 *  forward and before its owner moving back, so no move lands inside it. */
function getDataGridDropBesideSpans<TData extends object>(
  table: DataGridTableInstance<TData>,
  event: DragEndEvent
): DragEndEvent {
  const { active, over } = event
  if (!over || active.id === over.id) return event

  const rendered = [
    ...table.getStartVisibleLeafColumns(),
    ...table.getCenterVisibleLeafColumns(),
    ...table.getEndVisibleLeafColumns(),
  ].map((column) => column.id)
  const from = rendered.indexOf(String(active.id))
  const to = rendered.indexOf(String(over.id))
  if (from === -1 || to === -1) return event

  for (const [ownerId, covered] of getDataGridHeaderSpans(table)) {
    const leaves = [ownerId, ...covered.map((column) => column.id)]
    if (!leaves.includes(String(over.id))) continue
    if (leaves.includes(String(active.id))) return event
    const edge = from < to ? leaves[leaves.length - 1]! : leaves[0]!
    return edge === String(over.id)
      ? event
      : { ...event, over: { ...over, id: edge } }
  }

  return event
}

class DataGridKeyboardSensor extends KeyboardSensor {
  constructor(props: KeyboardSensorProps) {
    const { context, options } = props
    const getCoordinates = options.coordinateGetter
    super({
      ...props,
      context: {
        get current() {
          const current = context.current
          return {
            ...current,
            scrollableAncestors:
              current.scrollableAncestors.map(toLtrScrollView),
          }
        },
      },
      options: getCoordinates
        ? {
            ...options,
            coordinateGetter: (event, args) =>
              getCoordinates(event, { ...args, context: context.current }),
          }
        : options,
    })
  }
}

/** Holds the drag state apart, so that a drag does not re-render the table. */
function DataGridTableDndViewport({
  viewportRef,
  children,
}: {
  viewportRef: RefObject<HTMLDivElement | null>
  children: ReactNode
}) {
  const [isDraggingColumn, setIsDraggingColumn] = useState(false)

  useDndMonitor({
    onDragStart: () => setIsDraggingColumn(true),
    onDragEnd: () => setIsDraggingColumn(false),
    onDragCancel: () => setIsDraggingColumn(false),
  })

  useEffect(() => {
    if (!isDraggingColumn) return

    const { body, documentElement } = document
    const previousBodyCursor = body.style.cursor
    const previousDocumentCursor = documentElement.style.cursor

    body.style.cursor = "grabbing"
    documentElement.style.cursor = "grabbing"

    return () => {
      body.style.cursor = previousBodyCursor
      documentElement.style.cursor = previousDocumentCursor
    }
  }, [isDraggingColumn])

  return (
    <DataGridTableViewport
      viewportRef={viewportRef}
      className={
        isDraggingColumn
          ? "relative cursor-grabbing [&_*]:cursor-grabbing!"
          : "relative"
      }
    >
      {children}
    </DataGridTableViewport>
  )
}

function DataGridTableDnd<TData extends object>({
  handleDragEnd,
  footerContent,
  accessibility,
}: {
  handleDragEnd: (event: DragEndEvent) => void
  footerContent?: ReactNode
  /**
   * Forwarded to dnd-kit's `DndContext`: its screen-reader instructions and
   * live-region announcements, which default to dnd-kit's English strings.
   */
  accessibility?: DndContextProps["accessibility"]
}) {
  const { table, props } = useDataGrid()
  const mergedHeaderGroups = getDataGridTableMergedHeaderGroups(table)
  const containerRef = useRef<HTMLDivElement>(null)

  const sensors = useSensors(
    useSensor(MouseSensor, {}),
    useSensor(TouchSensor, {}),
    // Keyboard reordering moves one sortable position per keypress instead
    // of the sensor's raw 25px default.
    useSensor(DataGridKeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  // Custom modifier to restrict dragging within table bounds with edge offset
  const modifiers = useMemo(() => {
    const restrictToTableBounds: Modifier = ({
      draggingNodeRect,
      transform,
    }) => {
      if (!draggingNodeRect || !containerRef.current) {
        return { ...transform, y: 0 }
      }

      const containerRect = containerRef.current.getBoundingClientRect()
      const edgeOffset = 0

      const minX = containerRect.left - draggingNodeRect.left - edgeOffset
      const maxX =
        containerRect.right -
        draggingNodeRect.left -
        draggingNodeRect.width +
        edgeOffset

      return {
        ...transform,
        x: Math.min(Math.max(transform.x, minX), maxX),
        y: 0, // Lock vertical movement
      }
    }

    return [restrictToTableBounds]
  }, [])

  return (
    <DndContext
      accessibility={accessibility}
      collisionDetection={closestCenter}
      id={useId()}
      modifiers={modifiers}
      onDragEnd={(event) =>
        handleDragEnd(getDataGridDropBesideSpans(table, event))
      }
      sensors={sensors}
    >
      <DataGridTableDndViewport viewportRef={containerRef}>
        <DataGridTableBase>
          <DataGridTableHead>
            {mergedHeaderGroups.map((headerGroup, index) => {
              return (
                <DataGridTableHeadRow key={index} rowId={headerGroup.id}>
                  <SortableContext
                    items={table.state.columnOrder}
                    strategy={horizontalListSortingStrategy}
                  >
                    {/* Every row follows DataGridTableBase's colgroup,
                        which puts the fill col between the center and
                        end-pinned groups; a fill cell appended last hands
                        its width to the end-pinned column. One keyed
                        list, not three, so a column pinned into or out of
                        the end group moves instead of remounting, which
                        would drop keyboard focus. The fill spans every
                        head row, so only the first renders it. */}
                    {[
                      ...[
                        ...headerGroup.startHeaders,
                        ...headerGroup.centerHeaders,
                      ].map((header) => (
                        <DataGridTableDndHeader
                          header={header}
                          coveredHeaders={headerGroup.coveredHeaders.get(
                            header.id
                          )}
                          key={header.id}
                        />
                      )),
                      ...(index === 0
                        ? [
                            <DataGridTableFillHeadCell
                              key="__data-grid-fill"
                              rowSpan={mergedHeaderGroups.length}
                            />,
                          ]
                        : []),
                      ...headerGroup.endHeaders.map((header) => (
                        <DataGridTableDndHeader
                          header={header}
                          coveredHeaders={headerGroup.coveredHeaders.get(
                            header.id
                          )}
                          key={header.id}
                        />
                      )),
                    ]}
                  </SortableContext>
                </DataGridTableHeadRow>
              )
            })}
          </DataGridTableHead>

          {(props.tableLayout?.stripped || !props.tableLayout?.rowBorder) && (
            <DataGridTableRowSpacer />
          )}

          <DataGridTableBody>
            <MemoizedDataGridTableDndBodyRows table={table} />
          </DataGridTableBody>

          {footerContent && (
            <DataGridTableFoot>{footerContent}</DataGridTableFoot>
          )}
        </DataGridTableBase>
      </DataGridTableDndViewport>
    </DndContext>
  )
}

export { DataGridTableDnd }