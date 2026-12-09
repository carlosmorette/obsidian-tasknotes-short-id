const { Plugin, parseFrontMatterTags } = require('obsidian');

const FIELD = 'num';

module.exports = class TaskNotesShortId extends Plugin {
  onload() {
    this.last = 0;
    this.queue = Promise.resolve();
    this.app.workspace.onLayoutReady(() => {
      this.tasks()
        .sort((a, b) => this.created(a) - this.created(b))
        .forEach((file) => this.enqueue(file));
      this.registerEvent(this.app.metadataCache.on('changed', (file) => this.enqueue(file)));
    });
  }

  frontmatter(file) {
    return this.app.metadataCache.getFileCache(file)?.frontmatter;
  }

  // shortcut: only TaskNotes' "tag" identification method, upgrade if the vault switches to "property"
  isTask(file) {
    const tag = '#' + (this.app.plugins.plugins.tasknotes?.settings?.taskTag ?? 'task');
    return (parseFrontMatterTags(this.frontmatter(file)) ?? []).includes(tag);
  }

  tasks() {
    return this.app.vault.getMarkdownFiles().filter((file) => this.isTask(file));
  }

  created(file) {
    return new Date(this.frontmatter(file)?.dateCreated ?? file.stat.ctime).getTime();
  }

  // One assignment at a time, so two new tasks never read the same max.
  enqueue(file) {
    this.queue = this.queue.then(() => this.assign(file)).catch(console.error);
  }

  async assign(file) {
    if (!this.isTask(file) || this.frontmatter(file)?.[FIELD] != null) return;
    const numbers = this.tasks().map((task) => Number(this.frontmatter(task)?.[FIELD]) || 0);
    const next = Math.max(this.last, ...numbers) + 1;
    // The cache can lag behind the file, so re-check on the file itself.
    await this.app.fileManager.processFrontMatter(file, (fm) => {
      if (fm[FIELD] == null) fm[FIELD] = this.last = next;
    });
  }
};
