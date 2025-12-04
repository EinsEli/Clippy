import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

import { userSeedingData } from "./data/users";

async function main() {
	console.log("Seeding users...");
	for (const user of userSeedingData) {
		await prisma.user.upsert({
			where: { id: user.id },
			update: { ...user },
			create: { ...user },
		});
	}
	console.log("Seeding completed successfully!");
}

main()
	.then(async () => {
		await prisma.$disconnect();
	})
	.catch(async (e) => {
		console.error(e);
		await prisma.$disconnect();
		process.exit(1);
	});
