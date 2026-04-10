import { runSeeders } from "typeorm-extension";
import dataSource from "../data-source";
import ProjectSeeder from "./project.seeder";
import TaskSeeder from "./task.seeder";
import TeamSeeder from "./team.seeder";
import UserSeeder from "./user.seeder";

async function seed() {
  if (!dataSource.isInitialized) {
    await dataSource.initialize();
  }

  await runSeeders(dataSource, {
    seeds: [UserSeeder, TaskSeeder, TeamSeeder, ProjectSeeder],
  });

  await dataSource.destroy();
}

seed().catch(async (err) => {
  console.error("Seeding failed: ", err);

  if (dataSource.isInitialized) {
    await dataSource.destroy();
  }

  process.exit(1);
});
