export function filterPosts(posts = [], { search = '', subject = 'All' } = {}) {
  const q = search.trim().toLowerCase();
  return posts.filter((post) => {
    if (subject !== 'All' && post.subject !== subject) {
      return false;
    }
    if (q) {
      const text = `${post.title} ${post.body} ${post.subject}`.toLowerCase();
      if (!text.includes(q)) return false;
    }
    return true;
  });
}
