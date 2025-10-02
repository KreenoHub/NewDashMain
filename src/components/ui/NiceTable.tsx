
"use client";
import * as React from "react";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  SortingState,
  VisibilityState,
  ColumnFiltersState,
  PaginationState,
  useReactTable,
  TableMeta,
} from "@tanstack/react-table";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";

type Facet = { column: string; title: string; options: { label: string; value: string }[] };

// Add a meta interface to extend the table's metadata
interface ExtendedTableMeta<TData> extends TableMeta<TData> {
  updateData: (rowIndex: number, columnId: string, value: unknown) => void;
}


export type DataTableProps<TData, TValue> = {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  /** which column acts as global fuzzy-ish search (we’ll simple-contains here) */
  searchableColumns?: string[];
  /** faceted filters: will render checklists mapped to column ids */
  facets?: Facet[];
  initialVisibility?: VisibilityState;
  dir?: "ltr" | "rtl";
  searchPlaceholder?: string;

  /** pagination UI */
  defaultPageSize?: number;
  pageSizeOptions?: number[];
  meta?: TableMeta<TData>;
};

export function DataTable<TData, TValue>({
  columns,
  data,
  searchableColumns = [],
  facets = [],
  initialVisibility,
  dir = "ltr",
  searchPlaceholder = "חיפוש...",
  defaultPageSize = 10,
  pageSizeOptions = [10, 20, 50, 100],
  meta,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = React.useState("");
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>(initialVisibility ?? {});
  const [rowSelection, setRowSelection] = React.useState({});

  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: defaultPageSize,
  });

  const table = useReactTable({
    data,
    columns,
    state: { sorting, columnFilters, globalFilter, columnVisibility, rowSelection, pagination },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    globalFilterFn: (row, _colId, filterValue) => {
      if (!filterValue) return true;
      const v = String(filterValue).toLowerCase();
      return searchableColumns.some((c) => String(row.getValue<any>(c) ?? "").toLowerCase().includes(v));
    },
    meta,
  });

  const total = table.getFilteredRowModel().rows.length;
  const { pageIndex, pageSize } = table.getState().pagination;
  const from = total ? pageIndex * pageSize + 1 : 0;
  const to = Math.min((pageIndex + 1) * pageSize, total);

  return (
    <div dir={dir} className="w-full space-y-2">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        {searchableColumns.length > 0 && (
          <Input
            value={globalFilter ?? ""}
            onChange={(e) => table.setGlobalFilter(e.target.value)}
            placeholder={searchPlaceholder}
            className="h-9 w-[260px]"
          />
        )}

        {/* Faceted filters */}
        {facets.map((f) => {
          const col = table.getColumn(f.column);
          if (!col) return null;
          const selected = (col.getFilterValue() as string[]) ?? [];
          return (
            <DropdownMenu key={f.column}>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="h-9">
                  {f.title} <ChevronDown className="ms-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                {f.options.map((opt) => (
                  <DropdownMenuCheckboxItem
                    key={opt.value}
                    checked={selected.includes(opt.value)}
                    onCheckedChange={(checked) => {
                      const next = checked ? [...selected, opt.value] : selected.filter((v) => v !== opt.value);
                      col.setFilterValue(next.length ? next : undefined);
                    }}
                  >
                    {opt.label}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          );
        })}

        <Separator orientation="vertical" className="mx-1 h-5" />

        {/* View / column visibility */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="h-9">
              תצוגה <ChevronDown className="ms-2 h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            {table
              .getAllLeafColumns()
              .filter((c) => c.getCanHide())
              .map((column) => (
                <DropdownMenuCheckboxItem
                  key={column.id}
                  checked={column.getIsVisible()}
                  onCheckedChange={(v) => column.toggleVisibility(!!v)}
                >
                  {column.columnDef.header as any}
                </DropdownMenuCheckboxItem>
              ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((h) => (
                  <TableHead key={h.id}>
                    {h.isPlaceholder ? null : flexRender(h.column.columnDef.header, h.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  אין תוצאות
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-2">
        {/* Left: page size + range */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-sm">שורות בעמוד</span>
            <select
              className="h-9 rounded-md border bg-transparent px-2 text-sm"
              value={pageSize}
              onChange={(e) => table.setPageSize(Number(e.target.value))}
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
          <span className="text-sm tabular-nums">
            {from}-{to} מתוך {total}
          </span>
        </div>

        {/* Right: pager controls + goto */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => table.setPageIndex(0)}
            disabled={!table.getCanPreviousPage()}
            aria-label="עמוד ראשון"
          >
            <ChevronsRight className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            aria-label="עמוד קודם"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>

          <span className="text-sm">
            עמוד <strong>{pageIndex + 1}</strong> / {table.getPageCount() || 1}
          </span>

          <Button
            variant="outline"
            size="icon"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            aria-label="עמוד הבא"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => table.setPageIndex(table.getPageCount() - 1)}
            disabled={!table.getCanNextPage()}
            aria-label="עמוד אחרון"
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>

          {/* Go to page */}
          <label className="ms-2 flex items-center gap-2 text-sm">
            עבור לעמוד
            <Input
              type="number"
              className="h-9 w-16"
              min={1}
              max={Math.max(1, table.getPageCount())}
              value={pageIndex + 1}
              onChange={(e) => {
                const p = Number(e.target.value);
                if (Number.isFinite(p)) table.setPageIndex(Math.min(Math.max(p - 1, 0), table.getPageCount() - 1));
              }}
            />
          </label>
        </div>
      </div>
    </div>
  );
}
