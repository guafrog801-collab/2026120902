const answeredSubContentIds = new Set();
let answerCount = 0;

function formatAnswerTime(date) {
  return date.toLocaleTimeString('zh-TW', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
}

function recordAnswer(correct) {
  answerCount += 1;
  const now = new Date();
  const timeText = formatAnswerTime(now);

  const list = document.getElementById('answer-list');
  const summary = document.getElementById('answer-summary');
  const item = document.createElement('li');
  item.className = correct ? 'correct' : 'wrong';
  item.textContent = `第 ${answerCount} 題：${correct ? '答對' : '答錯'}｜時間：${timeText}`;
  list.appendChild(item);

  const correctCount = Array.from(list.children)
    .filter(child => child.classList.contains('correct'))
    .length;
  summary.textContent = `已作答 ${answerCount} 題，答對 ${correctCount} 題。`;

  if (correct && typeof growApple === 'function') {
    growApple();
  }

  if (answerCount === 5 && correctCount === 5 && typeof setTreeBlooming === 'function') {
    setTreeBlooming(true);
  } else if (typeof setTreeBlooming === 'function') {
    setTreeBlooming(false);
  }
}

async function startBridge(iframePromise) {
  const iframe = await iframePromise;
  if (!iframe) return;

  try {
    await new Promise((resolve, reject) => {
      let attempts = 0;
      const timer = setInterval(() => {
        attempts += 1;
        if (iframe.contentWindow && iframe.contentWindow.H5P && iframe.contentWindow.H5P.externalDispatcher) {
          clearInterval(timer);
          resolve();
        } else if (attempts >= 30) {
          clearInterval(timer);
          reject(new Error('找不到 H5P.externalDispatcher'));
        }
      }, 100);
    });

    const dispatcher = iframe.contentWindow.H5P.externalDispatcher;
    dispatcher.on('xAPI', event => {
      if (!event || typeof event.getVerb !== 'function') return;

      let verb = '';
      try {
        verb = event.getVerb();
      } catch (error) {
        return;
      }
      if (verb !== 'answered') return;

      let statement = null;
      if (typeof event.getStatement === 'function') {
        statement = event.getStatement();
      }
      const subContentId = statement && statement.object
        ? statement.object.id || statement.object.definition && statement.object.definition.name
        : null;
      if (subContentId && answeredSubContentIds.has(subContentId)) return;
      if (subContentId) answeredSubContentIds.add(subContentId);

      let correct = false;
      if (statement && statement.result) {
        correct = statement.result.success === true;
      } else {
        const score = typeof event.getScore === 'function' ? event.getScore() : 0;
        const maxScore = typeof event.getMaxScore === 'function' ? event.getMaxScore() : 0;
        correct = maxScore > 0 && score >= maxScore;
      }

      recordAnswer(correct);
    });
  } catch (error) {
    console.warn(error.message);
  }
}

function resetAnswers() {
  answerCount = 0;
  answeredSubContentIds.clear();
  document.getElementById('answer-list').innerHTML = '';
  if (typeof resetApples === 'function') resetApples();
}

window.addEventListener('DOMContentLoaded', () => {
  startBridge(window.h5pReady);

  const difficultySelect = document.getElementById('difficulty-select');
  difficultySelect.addEventListener('change', async () => {
    resetAnswers();
    const levelName = difficultySelect.options[difficultySelect.selectedIndex].text;
    document.getElementById('answer-summary').textContent =
      `已切換為「${levelName}」題庫，請重新作答。`;
    const nextUrl = new URL(window.location.href);
    nextUrl.searchParams.set('level', difficultySelect.value);
    window.location.href = nextUrl.toString();
  });
});
