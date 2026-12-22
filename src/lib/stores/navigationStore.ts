export const sections = ['Profile', 'Projects', 'Experience', 'Skills', 'Contact'];

export function sectionFor(url: URL) {
  if (url.pathname === '/my-life') return 'Life';
  const key = url.searchParams.get('section');
  return sections.find(name => name.toLowerCase() === key) ?? 'Home';
}
