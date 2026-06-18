let isPhotoAttached = false;

document.addEventListener('DOMContentLoaded', () => {
    if (typeof APP_DATA === 'undefined') {
        alert('データファイル(data.js)が見つかりません。');
        return;
    }
    renderTexts();
    initApp();
});

function renderTexts() {
    // A. 開始画面
    document.getElementById('start-title').innerText = APP_DATA.startScreen.title;
    document.getElementById('start-subtitle').innerText = APP_DATA.startScreen.subtitle;
    document.getElementById('start-notice-title').innerText = APP_DATA.startScreen.noticeTitle;
    const noticeUl = document.getElementById('start-notice-list');
    noticeUl.innerHTML = APP_DATA.startScreen.notices.map(text => `<li>${text}</li>`).join('');
    document.getElementById('startBtn').innerText = APP_DATA.startScreen.startBtnText;

    // B. メイン画面
    document.getElementById('main-title').innerText = APP_DATA.mainScreen.title;
    document.getElementById('main-subtitle').innerText = APP_DATA.mainScreen.subtitle;
    document.getElementById('progress-label').innerText = APP_DATA.mainScreen.progressLabel;

    // C. 終了画面
    document.getElementById('complete-icon').innerText = APP_DATA.completeScreen.successIcon;
    document.getElementById('complete-title').innerText = APP_DATA.completeScreen.title;
    document.getElementById('complete-subtitle').innerText = APP_DATA.completeScreen.subtitle;
    document.getElementById('complete-next-title').innerText = APP_DATA.completeScreen.nextStepTitle;
    document.getElementById('complete-next-desc').innerText = APP_DATA.completeScreen.nextStepDesc;
    document.getElementById('restartBtn').innerText = APP_DATA.completeScreen.restartBtnText;
}

function initApp() {
    const container = document.getElementById('checklist-container');
    if (!container) return;

    container.innerHTML = '';
    isPhotoAttached = false;

    // 工程カードの動的生成
    APP_DATA.steps.forEach(step => {
        const card = document.createElement('div');
        card.className = 'step-card';
        card.id = step.id;
        
        card.innerHTML = `
            <div class="step-header">
                <input type="checkbox" class="check-box" data-step-id="${step.id}">
                <span class="step-title">${step.title}</span>
            </div>
            <p class="step-desc">${step.description}</p>
        `;
        container.appendChild(card);

        card.addEventListener('click', (e) => {
            if (e.target.className === 'check-box') return;
            const checkbox = card.querySelector('.check-box');
            checkbox.checked = !checkbox.checked;
            toggleStep(step.id);
        });

        const checkbox = card.querySelector('.check-box');
        checkbox.addEventListener('change', () => toggleStep(step.id));
    });

    // エビデンスエリアを生成
    const evidenceCard = document.createElement('div');
    evidenceCard.className = 'evidence-card';
    evidenceCard.innerHTML = `
        <p class="evidence-title">${APP_DATA.mainScreen.evidenceTitle}</p>
        <p class="evidence-desc">${APP_DATA.mainScreen.evidenceDesc}</p>
        
        <div class="image-area" style="margin-bottom: 20px;">
            <span class="image-label" style="color: #0d47a1; font-weight: bold;">${APP_DATA.mainScreen.sampleLabel}</span>
            <img src="${APP_DATA.mainScreen.sampleImgSrc}" alt="${APP_DATA.mainScreen.sampleImgAlt}">
        </div>

        <button class="camera-btn" id="cameraBtn">${APP_DATA.mainScreen.cameraBtnText}</button>
        <input type="file" id="finalContainer" style="display: none;">
        
        <div class="preview-container">
            <span class="image-label" id="previewLabel" style="display: none; color: #2e7d32; font-weight: bold; margin-bottom: 5px;">${APP_DATA.mainScreen.previewLabel}</span>
            <div id="fileNameDisplay" style="display: none; padding: 12px; background: #f0f4f8; border-radius: 6px; font-family: monospace; font-size: 0.95rem; color: #333; word-break: break-all; border: 1px dashed #b0bec5; margin-top: 5px;"></div>
        </div>

        <button id="submitBtn" class="submit-btn hidden">${APP_DATA.mainScreen.submitBtnText}</button>
    `;
    container.appendChild(evidenceCard);

    document.getElementById('cameraBtn').addEventListener('click', () => {
        document.getElementById('finalContainer').click();
    });
    document.getElementById('finalContainer').addEventListener('change', previewFinalPhoto);
    document.getElementById('submitBtn').addEventListener('click', () => changeScreen('complete-screen'));

    document.getElementById('startBtn').onclick = () => changeScreen('main-screen');
    document.getElementById('restartBtn').onclick = () => {
        changeScreen('start-screen');
        initApp();
    };

    updateProgress();
}

function toggleStep(stepId) {
    const card = document.getElementById(stepId);
    const checkbox = card.querySelector('.check-box');
    
    if (checkbox.checked) {
        card.classList.add('completed');
    } else {
        card.classList.remove('completed');
    }
    updateProgress();
}

function updateProgress() {
    const total = APP_DATA.steps.length;
    const checked = document.querySelectorAll('.check-box:checked').length;
    const percentage = total > 0 ? (checked / total) * 100 : 0;
    
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    
    if (progressFill && progressText) {
        progressFill.style.width = percentage + '%';
        progressText.innerText = `${checked} / ${total} 完了`;
    }

    const submitBtn = document.getElementById('submitBtn');
    if (submitBtn) {
        if (checked === total && isPhotoAttached) {
            submitBtn.classList.remove('hidden');
        } else {
            submitBtn.classList.add('hidden');
        }
    }
}

// ファイル名を表示するフェイク機能
function previewFinalPhoto(event) {
    const file = event.target.files[0];
    const fileNameDisplay = document.getElementById('fileNameDisplay');
    const btn = document.getElementById('cameraBtn');
    const label = document.getElementById('previewLabel');
    
    if (file && fileNameDisplay && btn) {
        // 選択された実際のファイル名をそのまま要素に流し込む
        fileNameDisplay.innerText = file.name;
        fileNameDisplay.style.display = 'block';
        if (label) label.style.display = 'block';
        btn.innerText = APP_DATA.mainScreen.cameraRetakeText;
        
        isPhotoAttached = true; // 完了フラグをON
        updateProgress();
    }
}

function changeScreen(screenId) {
    document.querySelectorAll('.screen-view').forEach(screen => {
        screen.classList.add('hidden');
    });
    document.getElementById(screenId).classList.remove('hidden');
    window.scrollTo(0, 0);
}