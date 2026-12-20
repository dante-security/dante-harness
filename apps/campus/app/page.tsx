import path from "node:path";
import { FleetPageFacade } from "../service/fleetPageFacade.ts";
import { CampusApp } from "../service/CampusApp";

export default async function Page() {
  const root = path.resolve(process.cwd(), "../..");
  const opened = await new FleetPageFacade().open({
    fixture: path.join(root, "fixtures", "fleet.sample.json"),
    rootConfig: path.join(root, "harness.config.json"),
  });
  return (
    <CampusApp
      snapshot={opened.snapshot}
      stuckAfterS={opened.stuckAfter.seconds}
      picture={opened.picture}
    />
  );
}
