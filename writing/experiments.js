// All three examples use fictional data. Keep the underlying customers fixed
// while the reader changes one decision or the observation date.
const experiment = document.querySelector('.experiment');
const slider = experiment.querySelector('input');
const toggle = experiment.querySelector('.reveal');
const outcome = experiment.querySelector('.outcome');
const byId = id => document.getElementById(id);

function stock(sentA, reveal) {
  const shipments = [sentA, 20 - sentA];
  const demand = [15, 13];
  const sales = shipments.map((count, i) => Math.min(count, demand[i]));
  byId('sent-a').textContent = shipments[0];
  byId('sent-b').textContent = shipments[1];
  slider.setAttribute('aria-valuetext', `${sentA} at Store A and ${shipments[1]} at Store B`);

  experiment.querySelectorAll('.rack').forEach((rack, i) => {
    const count = shipments[i];
    const row = rack.querySelector('g');
    row.replaceChildren();
    const spacing = Math.min(24, 226 / (count - 1));
    for (let k = 0; k < count; k++) {
      const coat = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      coat.setAttribute('href', '../images/jackets.svg#jacket');
      coat.setAttribute('x', 120 + (k - (count - 1) / 2) * spacing);
      coat.setAttribute('y', 10);
      coat.setAttribute('width', 60);
      coat.setAttribute('height', 75);
      row.append(coat);
    }
    const report = rack.querySelector('.sales');
    report.textContent = `${sales[i]} sold`;
    if (reveal) {
      const actual = document.createElement('span');
      actual.textContent = `Demand ${demand[i]}`;
      report.append(actual);
    }
  });

  const gap = Math.abs(sales[0] - sales[1]);
  const leader = sales[0] > sales[1] ? 'A' : 'B';
  if (reveal) {
    const result = gap ? `Store ${leader} sold ${gap} more.` : 'Both stores sold ten.';
    outcome.textContent = result + ' Demand is higher at A, whatever you ship.';
  } else {
    outcome.textContent = gap
      ? `Store ${leader} sold ${gap} more. Would you send it more next week?`
      : 'Both stores sold out. Does that mean demand was equal?';
  }
  toggle.textContent = reveal ? 'Hide demand' : 'Reveal demand';
}

function quotes(deadline, reveal) {
  const replies = [
    { day: 1, booked: true }, { day: 2, booked: false },
    { day: 2, booked: true }, { day: 4, booked: true },
    { day: 5, booked: false }, { day: 6, booked: false }
  ];
  const list = experiment.querySelector('.quotes');
  list.replaceChildren();
  let sales = 0, cost = 0;
  replies.forEach(({ day, booked }, index) => {
    const inTime = day <= deadline;
    if (inTime && booked) sales += 100;
    cost += Math.min(day, deadline) * 5;

    const card = document.createElement('li');
    const name = document.createElement('small');
    const status = document.createElement('strong');
    const timing = document.createElement('small');
    name.textContent = 'Quote ' + (index + 1);
    if (inTime) {
      card.className = booked ? 'booked' : 'declined';
      status.textContent = booked ? 'Booked' : 'Declined';
      timing.textContent = 'Day ' + day;
    } else {
      status.textContent = 'Expired';
      timing.textContent = reveal ? `${booked ? 'Yes' : 'No'} on day ${day}` : 'No reply';
    }
    card.append(name, status, timing);
    list.append(card);
  });
  const duration = deadline === 1 ? '1 day' : deadline + ' days';
  byId('days').textContent = duration;
  slider.setAttribute('aria-valuetext', duration);
  outcome.textContent = `$${sales} in bookings − $${cost} in holding costs = $${sales - cost} net.`;
  toggle.disabled = deadline === 6;
  toggle.textContent = toggle.disabled ? 'All six customers replied in time'
    : reveal ? 'Hide late replies' : 'Reveal late replies';
}

function returns(day, reveal) {
  const products = [
    { sold: 40, returnDays: [2, 4, 4, 6, 7, 8, 9, 10, 11, 12, 14, 15, 16, 17, 18, 21, 22, 24, 26, 29] },
    { sold: 20, returnDays: [7, 16] }
  ];
  const margins = [];
  experiment.querySelectorAll('.product').forEach((product, i) => {
    const { sold, returnDays } = products[i];
    const returned = returnDays.filter(d => d <= day).length;
    const kept = sold - returned;
    margins.push(kept * 25 - returned * 5);
    const units = product.querySelector('.units');
    units.replaceChildren();
    for (let n = 0; n < sold; n++) {
      const unit = document.createElement('i');
      if (n >= kept) unit.className = 'returned';
      units.append(unit);
    }
    product.querySelector('.sales').textContent = `${returned} returned`;
  });
  byId('elapsed').textContent = day;
  slider.setAttribute('aria-valuetext', 'Day ' + day);
  outcome.textContent = `Margin so far is $${margins[0].toLocaleString('en-US')} for navy and $${margins[1]} for rust.`;
  byId('math').hidden = !reveal;
  byId('math').textContent = 'Each solid dot earns $25. Each hollow dot is a return that costs $5 to handle.';
  toggle.textContent = reveal ? 'Hide the calculation' : 'Show the calculation';
}

const render = { stock, quotes, returns }[experiment.dataset.model];
function update() {
  render(slider.valueAsNumber, toggle.getAttribute('aria-expanded') === 'true');
}
slider.addEventListener('input', update);
toggle.addEventListener('click', () => {
  toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
  update();
});
window.addEventListener('pageshow', update);
update();
experiment.querySelector('.play').hidden = false;

const hint = experiment.querySelector('.slide-hint');
if (hint) {
  hint.insertAdjacentHTML('afterbegin', `
    <svg viewBox="0 0 46 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path pathLength="1" d="M44 4C27 2 12 6 3 21L4 11 3 21 13 18"/>
    </svg>`);
  // On a short screen, start the hint when the slider comes into view.
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < .9) return;
    observer.disconnect();
    if (slider.value !== slider.defaultValue) return;
    const position = (slider.valueAsNumber - slider.min) / (slider.max - slider.min);
    hint.style.setProperty('--position', position);
    hint.classList.add('visible');
  }, { threshold: .9 });

  slider.addEventListener('input', () => {
    observer.disconnect();
    hint.classList.remove('visible');
  }, { once: true });
  observer.observe(slider);
}
