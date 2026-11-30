const apiEndpoint = '/api/stats';

async function fetchStats() {
    try {
        const response = await fetch(apiEndpoint);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        updateDashboard(data);
        updateStatus(true);
    } catch (error) {
        console.error('Error fetching stats:', error);
        updateStatus(false);
    }
}

function updateDashboard(data) {
    // Update CPU
    updateComponent('cpu', data.cpu.percentage, '%');

    // Update RAM
    const ramUsedGB = (data.ram.used / (1024 ** 3)).toFixed(1);
    const ramTotalGB = (data.ram.total / (1024 ** 3)).toFixed(1);
    updateComponent('ram', data.ram.percentage, 'GB', ramUsedGB, ramTotalGB);

    // Update Disk
    updateComponent('disk', data.disk.percentage, '%', (data.disk.used / (1024 ** 3)).toFixed(1), (data.disk.total / (1024 ** 3)).toFixed(1));

    // Update timestamp
    document.getElementById('last-updated').textContent = new Date().toLocaleTimeString();
}

function updateComponent(id, percentage, unit, used = null, total = null) {
    const valueEl = document.getElementById(`${id}-value`);
    const progressEl = document.getElementById(`${id}-progress`);
    const detailsEl = document.getElementById(`${id}-details`);

    const roundedPercent = Math.round(percentage);
    valueEl.textContent = roundedPercent;
    progressEl.style.width = `${roundedPercent}%`;

    if (detailsEl) {
        detailsEl.textContent = `${used} / ${total} GB`;
    }

    // Color coding for critical usage (> 90%)
    if (roundedPercent >= 90) {
        valueEl.classList.add('critical');
        progressEl.classList.add('critical');
    } else {
        valueEl.classList.remove('critical');
        progressEl.classList.remove('critical');
    }
}

function updateStatus(isOnline) {
    const badge = document.getElementById('status-badge');
    if (isOnline) {
        badge.textContent = 'System Online';
        badge.style.background = 'var(--success-color)';
    } else {
        badge.textContent = 'Connection Lost';
        badge.style.background = 'var(--danger-color)';
    }
}

// Initial fetch and interval
fetchStats();
setInterval(fetchStats, 2000);
