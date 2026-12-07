const fs = require("fs");
const path = require("path");
const { parseFzuProfilePage } = require("./web-parsers.cjs");

const snapshotsDir = path.join(__dirname, "../../data/collected/web-snapshots/teachers");

if (!fs.existsSync(snapshotsDir)) {
  console.log("No snapshots dir found");
  process.exit(0);
}

const files = fs.readdirSync(snapshotsDir).filter(f => f.endsWith(".json"));

let updated = 0;

for (const file of files) {
  if (!file.startsWith("teacher-fzu-")) continue;
  
  const filePath = path.join(snapshotsDir, file);
  const snapshot = JSON.parse(fs.readFileSync(filePath, "utf8"));
  
  if (snapshot.home && snapshot.home.body) {
    try {
      const parsed = parseFzuProfilePage(snapshot.home.body, snapshot.sourceUrl);
      
      // Update the snapshot sections with the newly parsed ones
      snapshot.sections = parsed.sections;
      
      fs.writeFileSync(filePath, JSON.stringify(snapshot, null, 2), "utf8");
      updated++;
    } catch (err) {
      console.error(`Error parsing ${file}: ${err.message}`);
    }
  }
}

console.log(`Successfully re-parsed ${updated} FZU teacher snapshots.`);
