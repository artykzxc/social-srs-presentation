import { init, use } from 'echarts/core';
import { PieChart } from 'echarts/charts';
import { SVGRenderer } from 'echarts/renderers';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { observations, summarize } from './observation';

use([PieChart, SVGRenderer]);

export function setupObservation() {
  const input = document.querySelector<HTMLInputElement>('#supported')!;
  const value = document.querySelector<HTMLOutputElement>('#value')!;
  const container = document.querySelector<HTMLElement>('#chart')!;
  const chart = init(container, undefined, { renderer: 'svg', width: 340, height: 290 });
  const formula = document.querySelector<HTMLElement>('#formula')!;

  function update() {
    const { supported, other, percent } = summarize(input.valueAsNumber);
    value.value = supported + ' из ' + observations;
    input.setAttribute('aria-valuetext', value.value);
    container.setAttribute('aria-label', 'Поддержка после ' + percent + '% ошибок');
    katex.render(String.raw`p = \frac{${supported}}{${observations}} \times 100\% = ${percent}\%`, formula);
    chart.setOption({
      animation: false,
      series: [{
        type: 'pie', radius: ['65%', '88%'], silent: true,
        label: { show: false }, labelLine: { show: false },
        data: [{ value: supported, itemStyle: { color: '#b93821' } },
               { value: other, itemStyle: { color: '#c9c1b4' } }],
      }],
    });
    container.dataset.percent = percent + '%';
  }
  input.addEventListener('input', update);
  update();
}
