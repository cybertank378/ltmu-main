import type { CampaignDTO } from "@/modules/crowdfunding/domain/dto/CrowdfundingDTO";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/shared-ui/components/Table";

interface CrowdfundingTableViewProps {
  readonly campaigns: readonly CampaignDTO[];
}

export function CrowdfundingTableView({
  campaigns,
}: CrowdfundingTableViewProps) {
  return (
    <Table>
      <TableHead>
        <TableRow>
          <TableHeaderCell>Program</TableHeaderCell>
          <TableHeaderCell>Tipe</TableHeaderCell>
          <TableHeaderCell>Status</TableHeaderCell>
          <TableHeaderCell>Item</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {campaigns.map((campaign) => (
          <TableRow key={campaign.id}>
            <TableCell className="font-medium text-slate-900">
              {campaign.title}
            </TableCell>
            <TableCell>{campaign.type}</TableCell>
            <TableCell>{campaign.status}</TableCell>
            <TableCell>{campaign.items.length}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
