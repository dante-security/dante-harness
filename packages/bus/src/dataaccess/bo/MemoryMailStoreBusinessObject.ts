export class MemoryMailStoreBusinessObject {
  private readonly sets = new Map<string, Set<string>>()
  private readonly lists = new Map<string, string[]>()

  sadd(key: string, member: string): void {
    let set = this.sets.get(key)
    if (!set) {
      set = new Set()
      this.sets.set(key, set)
    }
    set.add(member)
  }

  smembers(key: string): string[] {
    return [...(this.sets.get(key) ?? [])]
  }

  lpush(key: string, value: string): void {
    let list = this.lists.get(key)
    if (!list) {
      list = []
      this.lists.set(key, list)
    }
    list.unshift(value)
  }

  llen(key: string): number {
    return this.lists.get(key)?.length ?? 0
  }

  lindex(key: string, index: number): string | null {
    const list = this.lists.get(key) ?? []
    if (index < 0 || index >= list.length) return null
    return list[index] ?? null
  }

  del(key: string): void {
    this.lists.delete(key)
    this.sets.delete(key)
  }
}
