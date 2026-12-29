// Only the lightweight index needs a DOM backdrop. Its two layers share
// the studio panorama and crossfade their colour treatments.
export function ProjectBackdrop({React, slug}) {
  const [pair, setPair] = React.useState([null, slug]);
  if (pair[1] !== slug) setPair([pair[1], slug]);
  const h = React.createElement;
  return h('div', {className:'project-scenery', 'aria-hidden':true},
    ...pair.filter(Boolean).map(name => h('div', {key:name, 'data-scene':name})));
}
