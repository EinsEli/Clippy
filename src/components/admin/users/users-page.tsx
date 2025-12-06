import { getAllUsers } from "@/app/(server)/actions/admin/users/get-all";
import { InfoCard } from "@/components/admin/info-card";
import { columns } from "@/components/admin/users/table/columns";
import { UsersTable } from "@/components/admin/users/table/users-table";
import { AnimatedCard } from "@/components/ui/animated-card";
import { LuUsers } from "react-icons/lu";

export default async function UsersPageContent() {
	const users = await getAllUsers();

	return (
		<div className="flex flex-col gap-6 h-full">
			<div className="flex items-center gap-3">
				<div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 backdrop-blur-sm">
					<LuUsers className="h-5 w-5 text-primary" />
				</div>
				<div>
					<h1 className="text-2xl font-bold">Users</h1>
					<p className="text-sm text-muted-foreground">
						Manage user accounts and permissions
					</p>
				</div>
			</div>

			<div className="grid gap-4 md:grid-cols-3">
				<InfoCard title="Total Users" value={users.length} />
				<InfoCard
					title="Admins"
					value={users.filter((u) => u.role === "ADMIN").length}
				/>
				<InfoCard
					title="Total Clips"
					value={users.reduce((acc, u) => acc + u._count.clips, 0)}
				/>
			</div>

			<AnimatedCard>
				<UsersTable columns={columns} data={users} />
			</AnimatedCard>
		</div>
	);
}
