"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  type ColumnDef,
} from "@tanstack/react-table";
import { useCards, useDeleteCards } from "@/hooks/use-cards";
import { useDebounce } from "@/hooks/use-debounce";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  MoreHorizontal,
  Pencil,
  Trash2,
  ImageIcon,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import type { WbCard } from "@/types/wb";

export function ProductsTable() {
  const [search, setSearch] = useState("");
  const [photoFilter, setPhotoFilter] = useState<string>("-1");
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({});
  const [deleteDialog, setDeleteDialog] = useState<number[] | null>(null);

  const debouncedSearch = useDebounce(search, 400);
  const deleteCards = useDeleteCards();

  const {
    data,
    isLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useCards({
    limit: 20,
    textSearch: debouncedSearch || undefined,
    withPhoto: parseInt(photoFilter),
  });

  const cards = useMemo(
    () => data?.pages.flatMap((p) => p.cards) ?? [],
    [data]
  );

  const columns = useMemo<ColumnDef<WbCard>[]>(
    () => [
      {
        id: "select",
        header: ({ table }) => (
          <Checkbox
            checked={table.getIsAllPageRowsSelected()}
            indeterminate={table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()}
            onCheckedChange={() =>
              table.toggleAllPageRowsSelected(!table.getIsAllPageRowsSelected())
            }
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
          />
        ),
        size: 40,
      },
      {
        id: "photo",
        header: "",
        cell: ({ row }) => {
          const photo = row.original.photos[0];
          return photo ? (
            <img
              src={photo.tm}
              alt=""
              className="h-10 w-8 rounded object-cover"
            />
          ) : (
            <div className="flex h-10 w-8 items-center justify-center rounded bg-muted">
              <ImageIcon className="h-4 w-4 text-muted-foreground" />
            </div>
          );
        },
        size: 50,
      },
      {
        accessorKey: "nmID",
        header: "Артикул WB",
        cell: ({ row }) => (
          <span className="font-mono text-sm">{row.original.nmID}</span>
        ),
      },
      {
        accessorKey: "vendorCode",
        header: "Артикул",
      },
      {
        accessorKey: "title",
        header: "Название",
        cell: ({ row }) => (
          <span className="max-w-[200px] truncate block">
            {row.original.title}
          </span>
        ),
      },
      {
        accessorKey: "brand",
        header: "Бренд",
      },
      {
        accessorKey: "subjectName",
        header: "Категория",
      },
      {
        id: "sizes",
        header: "Размеры",
        cell: ({ row }) => (
          <span className="text-muted-foreground">
            {row.original.sizes.length}
          </span>
        ),
      },
      {
        id: "tags",
        header: "Ярлыки",
        cell: ({ row }) =>
          row.original.tags.map((tag) => (
            <Badge
              key={tag.id}
              variant="secondary"
              style={{ backgroundColor: `#${tag.color}` }}
              className="mr-1 text-xs"
            >
              {tag.name}
            </Badge>
          )),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              }
            />
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                render={<Link href={`/products/${row.original.nmID}/edit`} />}
              >
                <Pencil className="mr-2 h-4 w-4" />
                Редактировать
              </DropdownMenuItem>
              <DropdownMenuItem
                variant="destructive"
                onClick={() => setDeleteDialog([row.original.nmID])}
              >
                <Trash2 className="mr-2 h-4 w-4" />В корзину
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
        size: 50,
      },
    ],
    []
  );

  const table = useReactTable({
    data: cards,
    columns,
    getCoreRowModel: getCoreRowModel(),
    onRowSelectionChange: setRowSelection,
    state: { rowSelection },
    getRowId: (row) => String(row.nmID),
  });

  const selectedNmIDs = Object.keys(rowSelection)
    .filter((k) => rowSelection[k])
    .map(Number);

  async function handleDelete(nmIDs: number[]) {
    try {
      await deleteCards.mutateAsync(nmIDs);
      toast.success(`${nmIDs.length} товар(ов) перемещено в корзину`);
      setRowSelection({});
      setDeleteDialog(null);
    } catch {
      toast.error("Ошибка при удалении");
    }
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center gap-3">
        <Input
          placeholder="Поиск по артикулу, названию, баркоду..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
        <Select value={photoFilter} onValueChange={(v) => v && setPhotoFilter(v)}>
          <SelectTrigger className="w-[160px]">
            <SelectValue>
              {(value: string) => {
                const labels: Record<string, string> = { "-1": "Все товары", "1": "С фото", "0": "Без фото" };
                return labels[value] ?? "Все товары";
              }}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="-1">Все товары</SelectItem>
            <SelectItem value="1">С фото</SelectItem>
            <SelectItem value="0">Без фото</SelectItem>
          </SelectContent>
        </Select>
        {selectedNmIDs.length > 0 && (
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setDeleteDialog(selectedNmIDs)}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Удалить ({selectedNmIDs.length})
          </Button>
        )}
      </div>

      {/* Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {columns.map((_, j) => (
                    <TableCell key={j}>
                      <Skeleton className="h-5 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : cards.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-muted-foreground"
                >
                  Товары не найдены
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Load more */}
      {hasNextPage && (
        <div className="flex justify-center">
          <Button
            variant="outline"
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
          >
            {isFetchingNextPage && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            Загрузить ещё
          </Button>
        </div>
      )}

      {/* Delete dialog */}
      <Dialog
        open={deleteDialog !== null}
        onOpenChange={() => setDeleteDialog(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Переместить в корзину?</DialogTitle>
            <DialogDescription>
              {deleteDialog?.length === 1
                ? `Товар ${deleteDialog[0]} будет перемещён в корзину.`
                : `${deleteDialog?.length} товар(ов) будут перемещены в корзину.`}
              {" "}Их можно будет восстановить в течение 30 дней.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialog(null)}>
              Отмена
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteDialog && handleDelete(deleteDialog)}
              disabled={deleteCards.isPending}
            >
              {deleteCards.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              В корзину
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
