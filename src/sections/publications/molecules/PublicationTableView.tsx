import { formatDateJakarta } from "@/libs/DateUtils";
import type { PublicationResponseDTO } from "@/modules/publications/domain/dto/PublicationDTO";
import { StatusBadge } from "@/sections/publications/atoms/StatusBadge";
import { Button } from "@/shared-ui/components/Button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/shared-ui/components/Table";

interface PublicationTableViewProps {
  readonly items: readonly PublicationResponseDTO[];
  readonly isBusy?: boolean;
  readonly onSoftDelete?: (id: string) => void;
  readonly onRestore?: (id: string) => void;
}

export function PublicationTableView({
  items,
  isBusy = false,
  onSoftDelete,
  onRestore,
}: PublicationTableViewProps) {
  const hasActions = Boolean(onSoftDelete || onRestore);

  return (
    <Table>
      <TableHead>
        <TableRow>
          <TableHeaderCell>Judul</TableHeaderCell>
          <TableHeaderCell>Kategori</TableHeaderCell>
          <TableHeaderCell>Status</TableHeaderCell>
          <TableHeaderCell>Tanggal</TableHeaderCell>
          {hasActions ? (
            <TableHeaderCell className="text-right">Aksi</TableHeaderCell>
          ) : null}
        </TableRow>
      </TableHead>
      <TableBody>
        {items.map((item) => (
          <TableRow key={item.id}>
            <TableCell className="font-medium text-slate-900">
              {item.title}
            </TableCell>
            <TableCell>{item.category}</TableCell>
            <TableCell>
              <StatusBadge status={item.status} />
            </TableCell>
            <TableCell>
              {formatDateJakarta(item.publishedAt ?? item.createdAt)}
            </TableCell>
            {hasActions ? (
              <TableCell className="text-right">
                {item.deletedAt && onRestore ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="text"
                    disabled={isBusy}
                    onClick={() => onRestore(item.id)}
                  >
                    Pulihkan
                  </Button>
                ) : onSoftDelete ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="text"
                    color="error"
                    disabled={isBusy}
                    onClick={() => onSoftDelete(item.id)}
                  >
                    Arsipkan
                  </Button>
                ) : null}
              </TableCell>
            ) : null}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
