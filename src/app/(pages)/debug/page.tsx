import { steamgriddbGetGrid } from "@/app/(server)/actions/steamgriddb/get-grid";
import { steamgriddbSearch } from "@/app/(server)/actions/steamgriddb/search";
import { SGDBGame } from "steamgriddb";

export default async function DebugPage() {
	const results = await steamgriddbSearch("Portal 2");
	return (
		<div>
			<h1>Debug</h1>
			{/* <pre>{JSON.stringify(results, null, 2)}</pre> */}
			<div>
				{results.map((result) => (
					<GridItem result={result} key={result.id} />
				))}
			</div>
		</div>
	);
}

async function GridItem({ result }: { result: SGDBGame }) {
	const grids = await steamgriddbGetGrid(result.id);

	return (
		<div>
			<h2>{result.name}</h2>
			<pre>{JSON.stringify(grids[0]?.url, null, 2)}</pre>
			<img src={grids[0]?.url?.toString() ?? ""} alt={result.name} />
		</div>
	);
}
