import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

import { userSeedingData } from "./data/users";

async function main() {
	console.log("Seeding users...");
	for (const { passwordHash, ...user } of userSeedingData) {
		await prisma.user.upsert({
			where: { id: user.id },
			update: { ...user },
			create: { ...user },
		});

		if (!passwordHash) {
			console.warn(
				`No password hash configured for ${user.email}, skipping password.`,
			);
			continue;
		}

		await prisma.account.upsert({
			where: {
				providerId_accountId: {
					providerId: "credential",
					accountId: user.id,
				},
			},
			update: { password: passwordHash },
			create: {
				providerId: "credential",
				accountId: user.id,
				userId: user.id,
				password: passwordHash,
			},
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
