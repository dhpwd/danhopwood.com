/**
 * The `transition:name` values, one function per kind of thing named, so both
 * ends of a morph agree – see "View-transition names" in
 * docs/patterns/page-layout.md.
 */
export const postTransitionName = (id: string) => `post-${id}`;
export const tagTransitionName = (tag: string) => `tag-${tag}`;
