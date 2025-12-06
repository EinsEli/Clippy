import { Card, CardHeader, CardTitle } from "../ui/card";

export function InfoCard({
	title,
	value,
}: {
	title: string;
	value: React.ReactNode;
}) {
	return (
		<Card>
			<CardHeader className="flex flex-col gap-0">
				<CardTitle className="text-3xl font-bold">{value}</CardTitle>
				<CardTitle className="text-sm font-medium text-muted-foreground">
					{title}
				</CardTitle>
			</CardHeader>
		</Card>
	);
}
