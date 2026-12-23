const commands = {
  build: 'npm run build\nnpm test',
  preview: 'npm run freefair -- deploy --url http://localhost:5173/ --name my-project',
  monitor: 'npm run freefair -- status\nnpm run freefair -- watch --until-idle'
};

const command = document.querySelector('#command');
const feedback = document.querySelector('#feedback');
const tabs = document.querySelectorAll('[data-command]');
for (const tab of tabs) {
  tab.addEventListener('click', () => {
    command.textContent = commands[tab.dataset.command];
    feedback.textContent = '';
    for (const item of tabs) item.setAttribute('aria-pressed', String(item === tab));
  });
}

document.querySelector('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(command.textContent);
    feedback.textContent = 'Copied';
  } catch {
    feedback.textContent = 'Select the commands above to copy.';
  }
});

const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#site-nav');
menu.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
});
for (const link of nav.querySelectorAll('a')) {
  link.addEventListener('click', () => {
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
  });
}
