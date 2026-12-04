process.chdir(import.meta.dirname + "/..")

import fs from "fs"

const files = fs
  .readdirSync("found-logos/", { withFileTypes: true })
  .filter((dirent) => dirent.isFile())
  .map((dirent) => dirent.name)

const logos = files
  .map((file) => {
    const objOrArr = JSON.parse(fs.readFileSync("found-logos/" + file, "utf-8"))
    return Array.isArray(objOrArr) ? objOrArr : Object.values(objOrArr)
  })
  .flat()

export const foundDucksUrls = Array.from(new Set(logos))
