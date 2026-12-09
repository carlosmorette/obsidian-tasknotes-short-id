# TaskNotes Short ID

Obsidian plugin that gives every [TaskNotes](https://github.com/callumalpass/tasknotes) task a sequential number in the `num` property, so a task can be called by "task 21" instead of its UUID.

- On load, numbers every task without `num`, oldest `dateCreated` first.
- New tasks get the next number as soon as they are created.
- A task is any note with the TaskNotes task tag (`task` by default).

To show the number on cards, add `num` to the view's `order` list in the `.base` file.
To show it in the Edit task modal, add a TaskNotes user field with key `num` and type number (Settings > TaskNotes > user fields).

Install: copy or symlink this folder to `<vault>/.obsidian/plugins/tasknotes-short-id` and enable it.
