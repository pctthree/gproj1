document.addEventListener('DOMContentLoaded', () => {
    const scheduleContainer = document.getElementById('schedule');
    const searchInput = document.getElementById('categorySearch');
    let allTalks = [];

    // Fetch talks from API
    fetch('/api/talks')
        .then(response => response.json())
        .then(data => {
            allTalks = data;
            renderSchedule(allTalks);
        })
        .catch(error => console.error('Error fetching talks:', error));

    // Handle search input
    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const filteredTalks = allTalks.filter(talk => 
            talk.categories.some(cat => cat.toLowerCase().includes(searchTerm))
        );
        renderSchedule(filteredTalks);
    });

    function renderSchedule(talks) {
        scheduleContainer.innerHTML = '';

        if (talks.length === 0) {
            scheduleContainer.innerHTML = '<p style="text-align:center; padding: 2rem;">No talks found for this category.</p>';
            return;
        }

        // We want to show the full timeline including transitions and lunch
        // But if filtering, we only show matching talks.
        // Let's decide: if search is active, show matching talks only.
        // If search is empty, show full timeline with breaks.
        
        const isSearchActive = searchInput.value.trim() !== '';

        if (isSearchActive) {
            talks.forEach(talk => {
                scheduleContainer.appendChild(createTalkCard(talk));
            });
        } else {
            // Full schedule with breaks
            allTalks.forEach((talk, index) => {
                scheduleContainer.appendChild(createTalkCard(talk));

                // Transitions and Lunch
                if (index === 0 || index === 1) { // After Talk 1 and 2
                    scheduleContainer.appendChild(createBreakItem(
                        getTransitionTime(talk.end), 
                        '10m Transition'
                    ));
                } else if (index === 2) { // After Talk 3
                    scheduleContainer.appendChild(createBreakItem(
                        '1:20 PM - 2:20 PM', 
                        'Lunch Break', 
                        true
                    ));
                } else if (index === 3 || index === 4) { // After Talk 4 and 5
                    scheduleContainer.appendChild(createBreakItem(
                        getTransitionTime(talk.end), 
                        '10m Transition'
                    ));
                }
            });
        }
    }

    function createTalkCard(talk) {
        const card = document.createElement('div');
        card.className = 'talk-card';
        card.innerHTML = `
            <div class="time-slot">${talk.start} - ${talk.end}</div>
            <div class="talk-content">
                <h2 class="talk-title">${talk.title}</h2>
                <div class="speakers">${talk.speakers.join(', ')}</div>
                <p class="description">${talk.description}</p>
                <div class="tags">
                    ${talk.categories.map(cat => `<span class="tag">${cat}</span>`).join('')}
                    <span class="tag" style="background-color: #fef3c7; color: #92400e;">${talk.duration}</span>
                </div>
            </div>
        `;
        return card;
    }

    function createBreakItem(time, label, isLunch = false) {
        const div = document.createElement('div');
        div.className = `break-item ${isLunch ? 'lunch-break' : ''}`;
        div.innerHTML = `
            <span>${time}</span>
            <span>${label}</span>
        `;
        return div;
    }

    function getTransitionTime(endTime) {
        // Simple logic for our fixed schedule
        if (endTime === '11:00 AM') return '11:00 AM - 11:10 AM';
        if (endTime === '12:10 PM') return '12:10 PM - 12:20 PM';
        if (endTime === '3:20 PM') return '3:20 PM - 3:30 PM';
        if (endTime === '4:30 PM') return '4:30 PM - 4:40 PM';
        return '';
    }
});
