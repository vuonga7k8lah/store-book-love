declare module 'page-flip' {
  export class PageFlip {
    constructor(el: HTMLElement, settings: Record<string, unknown>)
    loadFromHTML(pages: HTMLElement[]): void
    on(event: 'flip', cb: (e: { data: unknown }) => void): void
    flipNext(): void
    flipPrev(): void
    turnToPage(page: number): void
    getCurrentPageIndex(): number
    destroy(): void
    getRender(): { render: (time: number) => void }
  }
}
