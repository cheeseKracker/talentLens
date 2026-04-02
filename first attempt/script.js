function showScreen(id){
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  const el = document.getElementById(id);
  if(el) el.classList.add('active');
}

document.addEventListener('DOMContentLoaded', ()=>{
  const analyze = document.getElementById('analyzeBtn');
  const toQuestions = document.getElementById('toQuestions');
  const table = document.querySelector('table.candidates');
  const moveInterview = document.getElementById('moveInterview');
  const toggleButtons = document.querySelectorAll('.toggle button');
  const lowModal = document.getElementById('lowModal');
  const cancelLow = document.getElementById('cancelLow');
  const generateAssignment = document.getElementById('generateAssignment');
  const rolloutAssignment = document.getElementById('rolloutAssignment');
  const assignmentPreview = document.getElementById('assignmentPreview');
  const jobDescEl = document.getElementById('jobDesc');

  let mode = 'high'; // default

  // Defensive: ensure modal is hidden on initial load
  if(lowModal){
    lowModal.classList.add('hidden');
    lowModal.setAttribute('aria-hidden','true');
  }

  // Toggle selection handling
  toggleButtons && toggleButtons.forEach(btn=>{
    btn.addEventListener('click', ()=>{
      console.log('toggle clicked:', btn.dataset.mode || btn.textContent.trim());
      toggleButtons.forEach(b=>b.classList.remove('selected'));
      btn.classList.add('selected');
      mode = btn.dataset.mode || (btn.textContent.includes('Low') ? 'low' : 'high');
    })
  });

  analyze && analyze.addEventListener('click', ()=>{
    console.log('analyze clicked; mode=', mode);
    // If Low Stakes selected, open Low-Stakes follow-up modal to generate assignment
    // Only open modal if the Low-Stakes button is explicitly selected to avoid accidental opens on load
    const lowSelectedBtn = document.querySelector('.toggle button[data-mode="low"].selected');
    if(mode === 'low' && lowSelectedBtn){
      // if no JD text, ask a short follow-up question
      const jd = jobDescEl && jobDescEl.value && jobDescEl.value.trim();
      if(!jd){
        const input = prompt('No job description detected. Please enter a 1-2 sentence role summary to generate an assignment:');
        if(!input){
          // user cancelled — do nothing
          return;
        }
        jobDescEl.value = input;
      }
      assignmentPreview.value = '';
      rolloutAssignment.disabled = true;
      lowModal.classList.remove('hidden');
      lowModal.setAttribute('aria-hidden','false');
      console.log('lowModal opened');
      return;
    }

    showScreen('screen2');
  });

  toQuestions && toQuestions.addEventListener('click', ()=>{
    showScreen('screen3');
  });

  if(table){
    table.querySelectorAll('tbody tr').forEach(row=>{
      row.addEventListener('click', ()=>{
        const id = row.dataset.id;
        // in a real prototype we'd populate fields — keep simple here
        showScreen('screen4');
      })
    })
  }

  moveInterview && moveInterview.addEventListener('click', ()=>{
    alert('Candidate moved to interview stage (prototype).');
  });

  // Modal actions
  cancelLow && cancelLow.addEventListener('click', ()=>{
    lowModal.classList.add('hidden');
    lowModal.setAttribute('aria-hidden','true');
  });

  generateAssignment && generateAssignment.addEventListener('click', ()=>{
    const jd = jobDescEl && jobDescEl.value ? jobDescEl.value.trim() : '';
    const generated = generateAssignmentFromJD(jd);
    assignmentPreview.value = generated;
    rolloutAssignment.disabled = false;
  });

  rolloutAssignment && rolloutAssignment.addEventListener('click', ()=>{
    // In a real app we'd call an API; here we simulate rollout
    alert('Assignment rolled out to candidates (prototype).');
    lowModal.classList.add('hidden');
    lowModal.setAttribute('aria-hidden','true');
  });

  // Simple generator that creates a concise code/technical exercise from JD text
  function generateAssignmentFromJD(jd){
    if(!jd) return 'Write a short technical exercise based on the role. (No JD provided)';
    // crude role extraction: look for common role keywords
    const roleMatch = jd.match(/(Product Manager|PM|Engineer|Developer|Data Scientist|Designer|Researcher|Frontend|Backend|Full[- ]Stack)/i);
    const role = roleMatch ? roleMatch[0] : 'candidate';
    // produce a short, 2-task exercise
    const task1 = `Task 1 — Build or design a minimal solution for the core problem described in the JD for the ${role}. Provide a README that explains the approach, trade-offs, and steps to run your solution.`;
    const task2 = `Task 2 — Write 3–5 unit tests or test cases that validate the main flow. Include expected inputs and outputs.`;
    const deliverable = 'Deliverables: repository or zipped project, README, and tests. Timebox: 2–4 hours.';
    return `${task1}\n\n${task2}\n\n${deliverable}`;
  }
});
