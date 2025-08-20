// Event Planning Portal JavaScript - Fixed Database Sync Version

// Data Storage
let data = {
    events: [],
    participants: [],
    registrations: [],
    schedule: [],
    results: [],
    expenses: []
};

let nextId = {
    events: 1,
    participants: 1,
    registrations: 1,
    schedule: 1,
    results: 1,
    expenses: 1
};

let selectedRows = {
    events: null,
    participants: null,
    registrations: null,
    schedule: null,
    results: null,
    expenses: null
};

// Initialize with sample data
function initializeSampleData() {
    // Data will be fetched from server
    nextId = {
        events: 3,
        participants: 3,
        registrations: 2,
        schedule: 2,
        results: 2,
        expenses: 2
    };
}

// Utility Functions
function validateDate(dateStr) {
    if (!dateStr || typeof dateStr !== 'string') return false;
    const regex = /^(\d{2})-(\d{2})-(\d{4})$/;
    if (!regex.test(dateStr)) return false;
    
    const [, day, month, year] = dateStr.match(regex);
    const date = new Date(year, month - 1, day);
    
    return date.getFullYear() == year && 
           date.getMonth() == month - 1 && 
           date.getDate() == day;
}

function parseDate(dateStr) {
    const [day, month, year] = dateStr.split('-');
    return new Date(year, month - 1, day);
}

function isUpcoming(dateStr) {
    try {
        const eventDate = parseDate(dateStr);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return eventDate >= today;
    } catch (e) {
        return false;
    }
}

function showError(message) {
    const errorModal = document.getElementById('errorModal');
    const errorMessage = document.getElementById('errorMessage');
    if (errorModal && errorMessage) {
        errorMessage.textContent = message;
        errorModal.classList.remove('hidden');
    } else {
        alert('Error: ' + message);
    }
}

function showSuccess(message) {
    const successModal = document.getElementById('successModal');
    const successMessage = document.getElementById('successMessage');
    if (successModal && successMessage) {
        successMessage.textContent = message;
        successModal.classList.remove('hidden');
    } else {
        alert('Success: ' + message);
    }
}

function clearForm(formId) {
    const form = document.getElementById(formId);
    if (form) {
        form.reset();
        form.querySelectorAll('.form-control.error').forEach(el => {
            el.classList.remove('error');
        });
    }
}

// Tab Management
function initializeTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    console.log('Found', tabButtons.length, 'tab buttons and', tabContents.length, 'tab contents');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            const targetTab = this.getAttribute('data-tab');
            console.log('Tab clicked:', targetTab);
            
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            
            this.classList.add('active');
            
            const targetContent = document.getElementById(targetTab);
            if (targetContent) {
                targetContent.classList.add('active');
                console.log('Switched to tab:', targetTab);
            } else {
                console.error('Tab content not found for:', targetTab);
            }
        });
    });
}

// Dashboard Updates
function updateDashboard() {
    try {
        const totalEvents = data.events.length;
        const upcomingEvents = data.events.filter(event => isUpcoming(event.start_date)).length;
        const totalParticipants = data.participants.length;
        const totalExpenses = data.expenses.reduce((sum, expense) => sum + (expense.amount || 0), 0);
        const totalPoints = data.results.reduce((sum, result) => sum + (result.points || 0), 0);

        const totalEventsEl = document.getElementById('totalEvents');
        const upcomingEventsEl = document.getElementById('upcomingEvents');
        const totalParticipantsEl = document.getElementById('totalParticipants');
        const totalExpensesEl = document.getElementById('totalExpenses');
        const totalPointsEl = document.getElementById('totalPoints');

        if (totalEventsEl) totalEventsEl.textContent = totalEvents;
        if (upcomingEventsEl) upcomingEventsEl.textContent = upcomingEvents;
        if (totalParticipantsEl) totalParticipantsEl.textContent = totalParticipants;
        if (totalExpensesEl) totalExpensesEl.textContent = `₹${totalExpenses.toFixed(2)}`;
        if (totalPointsEl) totalPointsEl.textContent = totalPoints.toFixed(0);
        
        console.log('Dashboard updated:', { totalEvents, upcomingEvents, totalParticipants, totalExpenses, totalPoints });
    } catch (error) {
        console.error('Error updating dashboard:', error);
    }
}

// Dropdown Population
function updateDropdowns() {
    try {
        const eventSelects = ['regEvent', 'schEvent', 'resEvent', 'expEvent'];
        const participantSelects = ['regParticipant'];

        eventSelects.forEach(selectId => {
            const select = document.getElementById(selectId);
            if (!select) return;
            
            const currentValue = select.value;
            select.innerHTML = '<option value="">Select Event</option>';
            
            data.events.forEach(event => {
                const option = document.createElement('option');
                option.value = event.id;
                option.textContent = event.name;
                select.appendChild(option);
            });
            
            if (currentValue) select.value = currentValue;
        });

        participantSelects.forEach(selectId => {
            const select = document.getElementById(selectId);
            if (!select) return;
            
            const currentValue = select.value;
            select.innerHTML = '<option value="">Select Participant</option>';
            
            data.participants.forEach(participant => {
                const option = document.createElement('option');
                option.value = participant.participant_id;
                option.textContent = participant.name;
                select.appendChild(option);
            });
            
            if (currentValue) select.value = currentValue;
        });
        
        console.log('Dropdowns updated');
    } catch (error) {
        console.error('Error updating dropdowns:', error);
    }
}

// Table Management
function renderTable(tableId, dataArray, columns, getRowData) {
    try {
        const table = document.getElementById(tableId);
        if (!table) {
            console.error('Table not found:', tableId);
            return;
        }
        
        const tbody = table.querySelector('tbody');
        if (!tbody) {
            console.error('Table body not found for:', tableId);
            return;
        }
        
        tbody.innerHTML = '';

        if (dataArray.length === 0) {
            const row = tbody.insertRow();
            const cell = row.insertCell();
            cell.colSpan = columns.length;
            cell.className = 'empty-state';
            cell.innerHTML = '<p>No data available</p>';
            return;
        }

        dataArray.forEach(item => {
            const row = tbody.insertRow();
            const rowData = getRowData(item);
            
            rowData.forEach(cellData => {
                const cell = row.insertCell();
                cell.textContent = cellData !== undefined && cellData !== null ? cellData : '';
            });

            row.addEventListener('click', () => {
                tbody.querySelectorAll('tr.selected').forEach(tr => tr.classList.remove('selected'));
                row.classList.add('selected');
                const tableName = tableId.replace('Table', '');
                selectedRows[tableName] = item;
                console.log('Selected row in', tableName, ':', item);
            });
        });
        
        console.log('Table rendered:', tableId, 'with', dataArray.length, 'items');
    } catch (error) {
        console.error('Error rendering table:', tableId, error);
    }
}

// Socket.IO Connection
const socket = io('https://backend-sgt9.onrender.com');

// Socket Event Listeners for all entities
socket.on('connect', () => {
    console.log('Connected to server');
    fetchAllData();
});

socket.on('disconnect', () => {
    console.log('❌ Socket disconnected from server');
});

socket.on('connect_error', (error) => {
    console.error('❌ Socket connection error:', error);
}); 

// Events
socket.on('eventsFetched', (events) => {
    console.log('Events received from backend:', events);
    data.events = events || [];
    renderEventsTable();
    updateDropdowns();
    updateDashboard();
});

socket.on('eventCreated', (event) => {
    console.log('Event created:', event);
    fetchAllData(); // Refresh all data to maintain consistency
});

socket.on('eventDeleted', (eventId) => {
    console.log('Event deleted:', eventId);
    fetchAllData(); // Refresh all data to maintain consistency
});

// Participants
socket.on('participantsFetched', (participants) => {
    console.log('Participants received from backend:', participants);
    data.participants = participants || [];
    renderParticipantsTable();
    updateDropdowns();
    updateDashboard();
});

socket.on('participantCreated', (participant) => {
    console.log('Participant created:', participant);
    fetchAllData();
});

socket.on('participantDeleted', (participantId) => {
    console.log('Participant deleted:', participantId);
    fetchAllData();
});

// Registrations
socket.on('registrationsFetched', (registrations) => {
    console.log('Registrations received from backend:', registrations);
    data.registrations = registrations || [];
    renderRegistrationsTable();
});

socket.on('registrationCreated', (registration) => {
    console.log('Registration created:', registration);
    fetchAllData();
});

socket.on('registrationDeleted', (registrationId) => {
    console.log('Registration deleted:', registrationId);
    fetchAllData();
});

// Schedule
socket.on('scheduleFetched', (schedule) => {
    console.log('Schedule received from backend:', schedule);
    data.schedule = schedule || [];
    renderScheduleTable();
});

socket.on('scheduleCreated', (scheduleItem) => {
    console.log('Schedule item created:', scheduleItem);
    fetchAllData();
});

socket.on('scheduleDeleted', (scheduleId) => {
    console.log('Schedule item deleted:', scheduleId);
    fetchAllData();
});

// Results
socket.on('resultsFetched', (results) => {
    console.log('Results received from backend:', results);
    data.results = results || [];
    renderResultsTable();
    updateDashboard();
});

socket.on('resultCreated', (result) => {
    console.log('Result created:', result);
    fetchAllData();
});

socket.on('resultDeleted', (resultId) => {
    console.log('Result deleted:', resultId);
    fetchAllData();
});

// Expenses
socket.on('expensesFetched', (expenses) => {
    console.log('Expenses received from backend:', expenses);
    data.expenses = expenses || [];
    renderExpensesTable();
    updateDashboard();
});

socket.on('expenseCreated', (expense) => {
    console.log('Expense created:', expense);
    fetchAllData();
});

socket.on('expenseDeleted', (expenseId) => {
    console.log('Expense deleted:', expenseId);
    fetchAllData();
});

// Error handling
socket.on('error', (error) => {
    console.error('Socket error:', error);
    showError(error.message || 'An error occurred');
});

// Fetch Functions
function fetchAllData() {
    console.log('Fetching all data from backend...');
    socket.emit('fetchEvents');
    socket.emit('fetchParticipants');
    socket.emit('fetchRegistrations');
    socket.emit('fetchSchedule');
    socket.emit('fetchResults');
    socket.emit('fetchExpenses');
}

function fetchEvents() {
    socket.emit('fetchEvents');
    console.log('Fetching events from backend...');
}

// Events Management
function renderEventsTable() {
    renderTable('eventsTable', data.events, 
        ['ID', 'Name', 'Category', 'Host School', 'Location', 'Start Date', 'End Date'],
        (event) => [
            event.id,
            event.name,
            event.category || 'General',
            event.host_school || '',
            event.location || '',
            event.start_date,
            event.end_date
        ]
    );
}

function addEvent(formData) {
    try {
        console.log('Adding event with data:', formData);
        
        // Validation
        if (!formData.name || !formData.name.trim()) {
            showError('Event name is required.');
            return false;
        }
        
        if (!formData.start_date || !formData.start_date.trim()) {
            showError('Start date is required.');
            return false;
        }
        
        if (!formData.end_date || !formData.end_date.trim()) {
            showError('End date is required.');
            return false;
        }

        if (!validateDate(formData.start_date.trim())) {
            showError('Start date must be in DD-MM-YYYY format.');
            return false;
        }
        
        if (!validateDate(formData.end_date.trim())) {
            showError('End date must be in DD-MM-YYYY format.');
            return false;
        }

        const startDate = parseDate(formData.start_date.trim());
        const endDate = parseDate(formData.end_date.trim());
        if (endDate < startDate) {
            showError('End date cannot be before start date.');
            return false;
        }

        const event = {
            name: formData.name.trim(),
            category: formData.category || 'General',
            host_school: (formData.host_school || '').trim(),
            location: (formData.location || '').trim(),
            start_date: formData.start_date.trim(),
            end_date: formData.end_date.trim()
        };

         console.log('About to emit createEvent with:', event);
        
        // Check if socket exists and is connected
        if (!socket) {
            console.error('❌ Socket is not initialized');
            showError('Connection error: Socket not initialized');
            return false;
        }
        
        if (!socket.connected) {
            console.error('❌ Socket is not connected');
            showError('Connection error: Not connected to server');
            return false;
        }
        
        // Emit to backend
        socket.emit('createEvent', event);
        console.log('✅ Event emission sent');
        showSuccess('Event added successfully!');
        return true;
    } catch (error) {
        console.error('Error adding event:', error);
        showError('Failed to add event. Please try again.');
        return false;
    }
}

function deleteEvent() {
    try {
        if (!selectedRows.events) {
            showError('Please select an event to delete.');
            return;
        }

        const eventId = selectedRows.events.id;
        console.log('Deleting event with ID:', eventId);
        
        // Emit to backend
        socket.emit('deleteEvent', eventId);
        selectedRows.events = null;
        showSuccess('Event and all related data deleted successfully!');
    } catch (error) {
        console.error('Error deleting event:', error);
        showError('Failed to delete event. Please try again.');
    }
}

// Participants Management
function renderParticipantsTable() {
    renderTable('participantsTable', data.participants,
        ['ID', 'Name', 'Grade', 'Phone', 'Email'],
        (participant) => [
            participant.id,
            participant.name,
            participant.grade || '',
            participant.phone || '',
            participant.email || ''
        ]
    );
}

function addParticipant(formData) {
    try {
        if (!formData.name || !formData.name.trim()) {
            showError('Participant name is required.');
            return false;
        }

        const participant = {
            name: formData.name.trim(),
            grade: (formData.grade || '').trim(),
            phone: (formData.phone || '').trim(),
            email: (formData.email || '').trim()
        };

        socket.emit('createParticipant', participant);
        console.log('Participant creation requested:', participant);
        showSuccess('Participant added successfully!');
        return true;
    } catch (error) {
        console.error('Error adding participant:', error);
        showError('Failed to add participant. Please try again.');
        return false;
    }
}

function deleteParticipant() {
    try {
        if (!selectedRows.participants) {
            showError('Please select a participant to delete.');
            return;
        }

        const participantId = selectedRows.participants.id;
        console.log('Deleting participant with ID:', participantId);
        
        socket.emit('deleteParticipant', participantId);
        selectedRows.participants = null;
        showSuccess('Participant and related registrations deleted successfully!');
    } catch (error) {
        console.error('Error deleting participant:', error);
        showError('Failed to delete participant. Please try again.');
    }
}

// Registrations Management
function renderRegistrationsTable() {
    const registrationsWithNames = data.registrations.map(reg => {
        const event = data.events.find(e => e.id === reg.event_id);
const participant = data.participants.find(p => p.participant_id === reg.participant_id);
        return {
            ...reg,
            event_name: event ? event.name : 'Unknown Event',
            participant_name: participant ? participant.name : 'Unknown Participant'
        };
    });

    renderTable('registrationsTable', registrationsWithNames,
        ['ID', 'Event', 'Participant', 'Role'],
        (reg) => [
            reg.id,
            reg.event_name,
            reg.participant_name,
            reg.role || 'Competitor'
        ]
    );
}

function addRegistration(formData) {
    try {
        if (!formData.event_id || !formData.participant_id) {
            showError('Please select both event and participant.');
            return false;
        }

        // Check for duplicate registration
        const exists = data.registrations.find(reg => 
            reg.event_id == formData.event_id && reg.participant_id == formData.participant_id
        );
        
        if (exists) {
            showError('This participant is already registered for this event.');
            return false;
        }

        const registration = {
            event_id: parseInt(formData.event_id),
            participant_id: parseInt(formData.participant_id),
            role: (formData.role || '').trim() || 'Competitor'
        };

        socket.emit('createRegistration', registration);
        console.log('Registration creation requested:', registration);
        showSuccess('Registration added successfully!');
        return true;
    } catch (error) {
        console.error('Error adding registration:', error);
        showError('Failed to add registration. Please try again.');
        return false;
    }
}

function deleteRegistration() {
    try {
        if (!selectedRows.registrations) {
            showError('Please select a registration to delete.');
            return;
        }

        const registrationId = selectedRows.registrations.id;
        socket.emit('deleteRegistration', registrationId);
        selectedRows.registrations = null;
        showSuccess('Registration deleted successfully!');
    } catch (error) {
        console.error('Error deleting registration:', error);
        showError('Failed to delete registration. Please try again.');
    }
}

// Schedule Management
function renderScheduleTable() {
    const scheduleWithEventNames = data.schedule.map(sch => {
        const event = data.events.find(e => e.id === sch.event_id);
        return {
            ...sch,
            event_name: event ? event.name : 'Unknown Event'
        };
    });

    renderTable('scheduleTable', scheduleWithEventNames,
        ['ID', 'Event', 'Item', 'Date', 'Time', 'Venue', 'Notes'],
        (sch) => [
            sch.id,
            sch.event_name,
            sch.item,
            sch.date,
            sch.time,
            sch.venue || '',
            sch.notes || ''
        ]
    );
}

function addScheduleItem(formData) {
    try {
        if (!formData.event_id) {
            showError('Please select an event.');
            return false;
        }
        
        if (!formData.item || !formData.item.trim()) {
            showError('Item/Activity is required.');
            return false;
        }
        
        if (!formData.date || !formData.date.trim()) {
            showError('Date is required.');
            return false;
        }
        
        if (!formData.time || !formData.time.trim()) {
            showError('Time is required.');
            return false;
        }

        if (!validateDate(formData.date.trim())) {
            showError('Date must be in DD-MM-YYYY format.');
            return false;
        }

        const scheduleItem = {
            event_id: parseInt(formData.event_id),
            item: formData.item.trim(),
            date: formData.date.trim(),
            time: formData.time.trim(),
            venue: (formData.venue || '').trim(),
            notes: (formData.notes || '').trim()
        };

        socket.emit('createSchedule', scheduleItem);
        console.log('Schedule item creation requested:', scheduleItem);
        showSuccess('Schedule item added successfully!');
        return true;
    } catch (error) {
        console.error('Error adding schedule item:', error);
        showError('Failed to add schedule item. Please try again.');
        return false;
    }
}

function deleteScheduleItem() {
    try {
        if (!selectedRows.schedule) {
            showError('Please select a schedule item to delete.');
            return;
        }

        const scheduleId = selectedRows.schedule.id;
        socket.emit('deleteSchedule', scheduleId);
        selectedRows.schedule = null;
        showSuccess('Schedule item deleted successfully!');
    } catch (error) {
        console.error('Error deleting schedule item:', error);
        showError('Failed to delete schedule item. Please try again.');
    }
}

// Results Management
function renderResultsTable() {
    const resultsWithEventNames = data.results.map(res => {
        const event = data.events.find(e => e.id === res.event_id);
        return {
            ...res,
            event_name: event ? event.name : 'Unknown Event'
        };
    });

    renderTable('resultsTable', resultsWithEventNames,
        ['ID', 'Event', 'Position', 'Award', 'Points', 'Notes'],
        (res) => [
            res.id,
            res.event_name,
            res.position || '',
            res.award || '',
            res.points || 0,
            res.notes || ''
        ]
    );
}

function addResult(formData) {
    try {
        if (!formData.event_id) {
            showError('Please select an event.');
            return false;
        }

        let points = 0;
        if (formData.points) {
            points = parseFloat(formData.points);
            if (isNaN(points) || points < 0) {
                showError('Points must be a valid non-negative number.');
                return false;
            }
        }

        const result = {
            event_id: parseInt(formData.event_id),
            position: (formData.position || '').trim(),
            award: (formData.award || '').trim(),
            points: points,
            notes: (formData.notes || '').trim()
        };

        socket.emit('createResult', result);
        console.log('Result creation requested:', result);
        showSuccess('Result added successfully!');
        return true;
    } catch (error) {
        console.error('Error adding result:', error);
        showError('Failed to add result. Please try again.');
        return false;
    }
}

function deleteResult() {
    try {
        if (!selectedRows.results) {
            showError('Please select a result to delete.');
            return;
        }

        const resultId = selectedRows.results.id;
        socket.emit('deleteResult', resultId);
        selectedRows.results = null;
        showSuccess('Result deleted successfully!');
    } catch (error) {
        console.error('Error deleting result:', error);
        showError('Failed to delete result. Please try again.');
    }
}

// Expenses Management
function renderExpensesTable() {
    const expensesWithEventNames = data.expenses.map(exp => {
        const event = data.events.find(e => e.id === exp.event_id);
        return {
            ...exp,
            event_name: event ? event.name : 'Unknown Event'
        };
    });

    renderTable('expensesTable', expensesWithEventNames,
        ['ID', 'Event', 'Category', 'Amount', 'Date', 'Notes'],
        (exp) => [
            exp.id,
            exp.event_name,
            exp.category || 'General',
            `₹${exp.amount.toFixed(2)}`,
            exp.date,
            exp.notes || ''
        ]
    );
}

function addExpense(formData) {
    try {
        if (!formData.event_id) {
            showError('Please select an event.');
            return false;
        }
        
        if (!formData.amount) {
            showError('Amount is required.');
            return false;
        }
        
        if (!formData.date || !formData.date.trim()) {
            showError('Date is required.');
            return false;
        }

        if (!validateDate(formData.date.trim())) {
            showError('Date must be in DD-MM-YYYY format.');
            return false;
        }

        const amount = parseFloat(formData.amount);
        if (isNaN(amount) || amount <= 0) {
            showError('Amount must be a positive number.');
            return false;
        }

        const expense = {
            event_id: parseInt(formData.event_id),
            category: formData.category || 'General',
            amount: amount,
            date: formData.date.trim(),
            notes: (formData.notes || '').trim()
        };

        socket.emit('createExpense', expense);
        console.log('Expense creation requested:', expense);
        showSuccess('Expense added successfully!');
        return true;
    } catch (error) {
        console.error('Error adding expense:', error);
        showError('Failed to add expense. Please try again.');
        return false;
    }
}

function deleteExpense() {
    try {
        if (!selectedRows.expenses) {
            showError('Please select an expense to delete.');
            return;
        }

        const expenseId = selectedRows.expenses.id;
        socket.emit('deleteExpense', expenseId);
        selectedRows.expenses = null;
        showSuccess('Expense deleted successfully!');
    } catch (error) {
        console.error('Error deleting expense:', error);
        showError('Failed to delete expense. Please try again.');
    }
}

// Export Functionality
function exportToCSV() {
    try {
        console.log('Starting CSV export...');
        
        const sheets = {
            'Events': data.events,
            'Participants': data.participants,
            'Registrations': data.registrations.map(reg => {
                const event = data.events.find(e => e.id === reg.event_id);
                const participant = data.participants.find(p => p.id === reg.participant_id);
                return {
                    id: reg.id,
                    event: event ? event.name : 'Unknown Event',
                    participant: participant ? participant.name : 'Unknown Participant',
                    role: reg.role
                };
            }),
            'Schedule': data.schedule.map(sch => {
                const event = data.events.find(e => e.id === sch.event_id);
                return {
                    id: sch.id,
                    event: event ? event.name : 'Unknown Event',
                    item: sch.item,
                    date: sch.date,
                    time: sch.time,
                    venue: sch.venue,
                    notes: sch.notes
                };
            }),
            'Results': data.results.map(res => {
                const event = data.events.find(e => e.id === res.event_id);
                return {
                    id: res.id,
                    event: event ? event.name : 'Unknown Event',
                    position: res.position,
                    award: res.award,
                    points: res.points,
                    notes: res.notes
                };
            }),
            'Expenses': data.expenses.map(exp => {
                const event = data.events.find(e => e.id === exp.event_id);
                return {
                    id: exp.id,
                    event: event ? event.name : 'Unknown Event',
                    category: exp.category,
                    amount: exp.amount,
                    date: exp.date,
                    notes: exp.notes
                };
            })
        };

        let csvContent = '';
        
        Object.keys(sheets).forEach(sheetName => {
            csvContent += `\n\n=== ${sheetName} ===\n`;
            const sheetData = sheets[sheetName];
            
            if (sheetData.length > 0) {
                const headers = Object.keys(sheetData[0]);
                csvContent += headers.join(',') + '\n';
                
                sheetData.forEach(row => {
                    const values = headers.map(header => {
                        const value = row[header] || '';
                        return `"${value.toString().replace(/"/g, '""')}"`;
                    });
                    csvContent += values.join(',') + '\n';
                });
            } else {
                csvContent += 'No data available\n';
            }
        });

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', 'interschool_events.csv');
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        console.log('CSV export completed');
        showSuccess('Data exported successfully as CSV file!');
    } catch (error) {
        console.error('Error exporting CSV:', error);
        showError('Failed to export data. Please try again.');
    }
}

// Render all tables
function renderAllTables() {
    console.log('Rendering all tables...');
    renderEventsTable();
    renderParticipantsTable();
    renderRegistrationsTable();
    renderScheduleTable();
    renderResultsTable();
    renderExpensesTable();
    console.log('All tables rendered');
}

// Form Handlers
function initializeFormHandlers() {
    console.log('Initializing form handlers...');
    
    try {
        // Event form
        const eventForm = document.getElementById('eventForm');
        if (eventForm) {
            eventForm.addEventListener('submit', (e) => {
                e.preventDefault();
                console.log('Event form submitted');
                const formData = {
                    name: document.getElementById('eventName')?.value || '',
                    category: document.getElementById('eventCategory')?.value || '',
                    host_school: document.getElementById('hostSchool')?.value || '',
                    location: document.getElementById('location')?.value || '',
                    start_date: document.getElementById('startDate')?.value || '',
                    end_date: document.getElementById('endDate')?.value || ''
                };
                if (addEvent(formData)) {
                    clearForm('eventForm');
                }
            }); 
        }

        // Participant form
        const participantForm = document.getElementById('participantForm');
        if (participantForm) {
            participantForm.addEventListener('submit', (e) => {
                e.preventDefault();
                console.log('Participant form submitted');
                const formData = {
                    name: document.getElementById('participantName')?.value || '',
                    grade: document.getElementById('grade')?.value || '',
                    phone: document.getElementById('phone')?.value || '',
                    email: document.getElementById('email')?.value || ''
                };
                if (addParticipant(formData)) {
                    clearForm('participantForm');
                }
            });
        }

        // Registration form
        const registrationForm = document.getElementById('registrationForm');
        if (registrationForm) {
            registrationForm.addEventListener('submit', (e) => {
                e.preventDefault();
                console.log('Registration form submitted');
                const formData = {
                    event_id: document.getElementById('regEvent')?.value || '',
                    participant_id: document.getElementById('regParticipant')?.value || '',
                    role: document.getElementById('role')?.value || ''
                };
                if (addRegistration(formData)) {
                    clearForm('registrationForm');
                }
            });
        }

        // Schedule form
        const scheduleForm = document.getElementById('scheduleForm');
        if (scheduleForm) {
            scheduleForm.addEventListener('submit', (e) => {
                e.preventDefault();
                console.log('Schedule form submitted');
                const formData = {
                    event_id: document.getElementById('schEvent')?.value || '',
                    item: document.getElementById('item')?.value || '',
                    date: document.getElementById('schDate')?.value || '',
                    time: document.getElementById('time')?.value || '',
                    venue: document.getElementById('venue')?.value || '',
                    notes: document.getElementById('schNotes')?.value || ''
                };
                if (addScheduleItem(formData)) {
                    clearForm('scheduleForm');
                }
            });
        }

        // Result form
        const resultForm = document.getElementById('resultForm');
        if (resultForm) {
            resultForm.addEventListener('submit', (e) => {
                e.preventDefault();
                console.log('Result form submitted');
                const formData = {
                    event_id: document.getElementById('resEvent')?.value || '',
                    position: document.getElementById('position')?.value || '',
                    award: document.getElementById('award')?.value || '',
                    points: document.getElementById('points')?.value || '',
                    notes: document.getElementById('resNotes')?.value || ''
                };
                if (addResult(formData)) {
                    clearForm('resultForm');
                }
            });
        }

        // Expense form
        const expenseForm = document.getElementById('expenseForm');
        if (expenseForm) {
            expenseForm.addEventListener('submit', (e) => {
                e.preventDefault();
                console.log('Expense form submitted');
                const formData = {
                    event_id: document.getElementById('expEvent')?.value || '',
                    category: document.getElementById('expCategory')?.value || '',
                    amount: document.getElementById('amount')?.value || '',
                    date: document.getElementById('expDate')?.value || '',
                    notes: document.getElementById('expNotes')?.value || ''
                };
                if (addExpense(formData)) {
                    clearForm('expenseForm');
                }
            });
        }

        // Delete buttons
        const deleteButtons = [
            { id: 'deleteEvent', handler: deleteEvent },
            { id: 'deleteParticipant', handler: deleteParticipant },
            { id: 'deleteRegistration', handler: deleteRegistration },
            { id: 'deleteSchedule', handler: deleteScheduleItem },
            { id: 'deleteResult', handler: deleteResult },
            { id: 'deleteExpense', handler: deleteExpense }
        ];

        deleteButtons.forEach(({ id, handler }) => {
            const btn = document.getElementById(id);
            if (btn) {
                btn.addEventListener('click', (e) => {
                    e.preventDefault();
                    console.log('Delete button clicked:', id);
                    handler();
                });
            }
        });

        // Export button
        const exportBtn = document.getElementById('exportBtn');
        if (exportBtn) {
            exportBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Export button clicked');
                exportToCSV();
            });
        }

        // Modal close buttons
        const closeError = document.getElementById('closeError');
        if (closeError) {
            closeError.addEventListener('click', () => {
                document.getElementById('errorModal')?.classList.add('hidden');
            });
        }
        
        const closeSuccess = document.getElementById('closeSuccess');
        if (closeSuccess) {
            closeSuccess.addEventListener('click', () => {
                document.getElementById('successModal')?.classList.add('hidden');
            });
        }

        // Close modals on background click
        const errorModal = document.getElementById('errorModal');
        if (errorModal) {
            errorModal.addEventListener('click', (e) => {
                if (e.target === e.currentTarget) {
                    errorModal.classList.add('hidden');
                }
            });
        }
        
        const successModal = document.getElementById('successModal');
        if (successModal) {
            successModal.addEventListener('click', (e) => {
                if (e.target === e.currentTarget) {
                    successModal.classList.add('hidden');
                }
            });
        }
        
        console.log('Form handlers initialized successfully');
    } catch (error) {
        console.error('Error initializing form handlers:', error);
    }
}

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM Content Loaded - Starting initialization...');
    try {
        initializeSampleData();
        console.log('Sample data initialized');
        
        initializeTabs();
        console.log('Tabs initialized');
        
        initializeFormHandlers();
        console.log('Form handlers initialized');
        
        // Initial fetch will be triggered by socket connection
        console.log('Event Planning Portal initialized successfully!');
    } catch (error) {
        console.error('Error during initialization:', error);
    }
});
