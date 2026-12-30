# Developer Hub (for Claude)

This folder is the Developer Hub app: it shows the user's projects in one list. Speak the user's language, keep it short and plain.

## If they want to install it
Open `Developer Hub.exe`. If Node.js is missing, the program offers to install it. It adds its own shortcuts the first time it opens. Do not touch the code.

## Writing a task to the list
Each project is a `data/<id>.json` file (id: lowercase letters, digits and hyphens). The screen reads it again every 15 seconds. When a task is done, take it out of the `sira` list, add any new task to `sira`, and add anything untested to `denenmedi`. Leave the other fields alone. The field names are Turkish and must stay exactly as they are; write the values in the user's language.

```json
{
  "ad": "Finito",
  "klasor": "C:/Projects/finito",
  "sira": [{ "is": "Add it to the site", "kim": "claude" }],
  "denenmedi": ["Windows 10"],
  "biten": [{ "is": "Pick the new name", "an": "2026-12-29T13:00:00.000Z" }]
}
```

- `ad`: the project's name.
- `klasor`: the full path of the project, or its path in the workspace. If you give a list, the first one that exists is used. Optional.
- `sira`: what is next. `is` is the task, `kim` is whose turn it is: `sen` (the user) or `claude`. The first task in the list is shown on the main screen.
- `denenmedi`: things that are done but not tested.
- `biten`: finished work that git does not show, with the time in `an`. Git commits appear by themselves; do not write them here.
- `durum` and `baglanti` (optional): a status text and a link for work without its own git repository, e.g. `"durum": "Published"`.
- `bolumler` (optional): folders that live elsewhere but are part of this project.
- `gizli`: a project taken off the list. The file is not deleted.

`data/_settings.json`, `data/_releases.json` and `data/studio/` are the program's own records; do not edit them.
