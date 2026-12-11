import { select } from 'd3';

// Spokes represent sources of social experience. Length carries no quantitative meaning.
export function drawAgents() {
  const names = ['Семья', 'Сверстники', 'Школа и вуз', 'Коллеги', 'Медиа'];
  const nodes = names.map((name, index) => {
    const angle = index * 2 * Math.PI / names.length - Math.PI / 2;
    return { name, x: 210 + 135 * Math.cos(angle), y: 195 + 135 * Math.sin(angle) };
  });
  const svg = select('#network').append('svg').attr('viewBox', '0 0 420 400');
  svg.append('circle').attr('cx', 210).attr('cy', 195).attr('r', 135)
    .attr('fill', 'none').attr('stroke', '#bdb6a9').attr('stroke-dasharray', '3 6');
  svg.selectAll('line').data(nodes).join('line').attr('x1', 210).attr('y1', 195)
    .attr('x2', d => d.x).attr('y2', d => d.y).attr('stroke', '#8e857b').attr('stroke-width', 2);
  const labels = svg.selectAll('g').data(nodes).join('g')
    .attr('transform', d => 'translate(' + d.x + ',' + d.y + ')');
  labels.append('circle').attr('r', 10).attr('fill', '#b93821');
  labels.append('text').attr('text-anchor', 'middle').attr('y', d => d.y < 190 ? -18 : 35)
    .attr('font-size', 22).attr('font-weight', 700).attr('stroke', '#f5f0e6')
    .attr('stroke-width', 5).attr('paint-order', 'stroke').text(d => d.name);
  svg.append('circle').attr('cx', 210).attr('cy', 195).attr('r', 58).attr('fill', '#23231f');
  svg.append('text').attr('x', 210).attr('y', 203).attr('text-anchor', 'middle')
    .attr('fill', '#f5f0e6').attr('font-size', 23).text('Человек');
}
