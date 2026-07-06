import React, { useState, useEffect } from 'react';
import API from '../api';

function getValId(field) {
  if (!field) return null;
  return typeof field === 'object' ? field._id : field;
}

export default function PlayerView({ 
  selectedCourse, 
  selectedEnrollment, 
  onNavigate, 
  showNotification, 
  setLoading 
}) {
  const [modules, setModules] = useState([]);
  const [openModules, setOpenModules] = useState({});
  const [openSubModules, setOpenSubModules] = useState({});
  const [finalAssignments, setFinalAssignments] = useState([]);
  const [progress, setProgress] = useState(0);
  const [enrollments, setEnrollments] = useState([]);
  const [selectedModuleId, setSelectedModuleId] = useState('');
  const [hasCertificate, setHasCertificate] = useState(false);
  const [certifiedCourseIds, setCertifiedCourseIds] = useState([]);
  const [loadingLocal, setLoadingLocal] = useState(true);
  const [notes, setNotes] = useState([]);
  const [newNoteText, setNewNoteText] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  
  // Quiz states
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [quizChecked, setQuizChecked] = useState(false);
  
  // Right detail panel states
  const [activeItem, setActiveItem] = useState(null); // video or assignment
  const [activeItemType, setActiveItemType] = useState(''); // 'video' or 'assignment'
  const [activeSubModule, setActiveSubModule] = useState(null); // parent submodule
  const [itemCompleted, setItemCompleted] = useState(false);
  const [submissionText, setSubmissionText] = useState('');

  // Course specifications
  const courseId = selectedCourse ? selectedCourse._id : null;
  const isVirtual = selectedCourse ? selectedCourse.isVirtual : false;
  const courseTitle = selectedCourse ? selectedCourse.name : 'Course';
  const currentCourses = isVirtual ? (selectedCourse?.courses || []) : (selectedCourse ? [selectedCourse] : []);

  const loadPlayerData = async (silent = false) => {
    if (!selectedCourse) return;
    if (!silent) setLoadingLocal(true);
    
    try {
      let activeEnrollments = [];
      let coursesList = [];

      const [allEnrolls, allCerts] = await Promise.all([
        API.getMyEnrollments(),
        API.getMyCertificates().catch(() => [])
      ]);

      if (isVirtual) {
        coursesList = selectedCourse.courses || [];
        const courseIds = coursesList.map(c => c._id);
        activeEnrollments = allEnrolls.filter(e => courseIds.includes(getValId(e.courseId)));
      } else {
        coursesList = [selectedCourse];
        activeEnrollments = allEnrolls.filter(e => getValId(e.courseId) === courseId);
      }

      setEnrollments(activeEnrollments);

      // Check if certificate already exists
      const firstCourseId = isVirtual ? selectedCourse.courses[0]?._id : courseId;
      const certExists = allCerts.some(cert => getValId(cert.courseId) === firstCourseId);
      setHasCertificate(certExists);
      setCertifiedCourseIds(allCerts.map(cert => getValId(cert.courseId)));

      if (activeEnrollments.length > 0) {
        const sumProgress = activeEnrollments.reduce((sum, e) => {
          const raw = e.progressPercentage !== undefined ? e.progressPercentage : (e.progress || 0);
          return sum + Math.min(100, Math.max(0, Math.round(raw)));
        }, 0);
        const avgProgress = Math.min(100, Math.round(sumProgress / activeEnrollments.length));
        setProgress(avgProgress);
      }

      // Compile modules & final assignments
      const compiledModules = [];
      const compiledFinalAssignments = [];
      for (const c of coursesList) {
        const enroll = activeEnrollments.find(e => getValId(e.courseId) === c._id) || { progress: 0, completedSubModules: [] };
        
        const hasEmbeddedCurriculum = Array.isArray(c.modules) && 
                                      c.modules.length > 0 && 
                                      (Array.isArray(c.modules[0].subModules) || Array.isArray(c.modules[0].submodules));
        
        let mods = hasEmbeddedCurriculum ? c.modules : null;
        let finalAssigns = Array.isArray(c.finalAssignments) ? c.finalAssignments : 
                           (Array.isArray(c.finalassignments) ? c.finalassignments : null);
        
        if (!mods || !finalAssigns) {
          const [fetchedMods, fetchedFinalAssigns] = await Promise.all([
            mods ? Promise.resolve(mods) : API.getModules(c._id).catch(() => []),
            finalAssigns ? Promise.resolve(finalAssigns) : API.getFinalAssignments(c._id).catch(() => [])
          ]);
          mods = fetchedMods;
          finalAssigns = fetchedFinalAssigns;
        }
        
        for (const m of mods) {
          let submodules = Array.isArray(m.subModules) ? m.subModules : (Array.isArray(m.submodules) ? m.submodules : null);
          let assignments = Array.isArray(m.assignments) ? m.assignments : null;
          
          const hasEmbeddedSubmods = Array.isArray(submodules) && 
                                     submodules.length > 0 && 
                                     Array.isArray(submodules[0].videos);
          if (!hasEmbeddedSubmods) {
            submodules = null;
          }
          
          if (!submodules || !assignments) {
            const [fetchedSubmods, fetchedAssignments] = await Promise.all([
              submodules ? Promise.resolve(submodules) : API.getSubModules(m._id).catch(() => []),
              assignments ? Promise.resolve(assignments) : API.getAssignments(m._id).catch(() => [])
            ]);
            submodules = fetchedSubmods;
            assignments = fetchedAssignments;
          }

          const detailedSubmodules = await Promise.all(submodules.map(async (sm) => {
            let vids = Array.isArray(sm.videos) ? sm.videos : null;
            if (!vids) {
              vids = await API.getVideos(sm._id).catch(() => []);
            }
            const isCompleted = enroll.completedSubModules && enroll.completedSubModules.includes(sm._id);
            return {
              ...sm,
              videos: vids,
              isCompleted
            };
          }));

          const detailedAssignments = assignments.map(a => {
            const isCompleted = enroll.completedSubModules && enroll.completedSubModules.includes(a._id);
            return {
              ...a,
              isCompleted
            };
          });

          compiledModules.push({
            ...m,
            enrollId: enroll._id,
            submodules: detailedSubmodules,
            assignments: detailedAssignments
          });
        }
        
        const detailedFinalAssigns = finalAssigns.map(fa => {
          const isCompleted = enroll.completedSubModules && enroll.completedSubModules.includes(fa._id);
          return {
            ...fa,
            enrollId: enroll._id,
            isCompleted
          };
        });
        compiledFinalAssignments.push(...detailedFinalAssigns);
      }

      compiledModules.sort((a, b) => (a.order || 0) - (b.order || 0));
      setModules(compiledModules);
      if (compiledModules.length > 0) {
        setSelectedModuleId(compiledModules[0]._id);
      }
      setFinalAssignments(compiledFinalAssignments);

      // Auto-open modules
      const initialOpen = {};
      compiledModules.forEach(m => {
        initialOpen[m._id] = true;
      });
      setOpenModules(initialOpen);
      
      // Auto-open submodules
      const initialSubOpen = {};
      compiledModules.forEach(m => {
        m.submodules.forEach(sm => {
          initialSubOpen[sm._id] = true;
        });
      });
      setOpenSubModules(initialSubOpen);

      // Fetch course notes
      try {
        const notesRes = await API.getNotesForCourse(firstCourseId);
        const notesData = Array.isArray(notesRes) ? notesRes : (notesRes?.data || []);
        setNotes(notesData);
      } catch (notesErr) {
        console.warn("Could not load course notes:", notesErr);
      }

    } catch (err) {
      showNotification('Error loading player modules: ' + err.message, 'danger');
    } finally {
      setLoadingLocal(false);
    }
  };

  useEffect(() => {
    loadPlayerData(false);
  }, [selectedCourse, selectedEnrollment]);

  const handleCancelEnrollment = async () => {
    if (!window.confirm("Are you sure you want to cancel this course enrollment? Your progress will be lost.")) {
      return;
    }

    setLoading(true);
    try {
      // Cancel all enrollments
      await Promise.all(enrollments.map(e => API.cancelEnrollment(e._id).catch(() => {})));
      showNotification('Enrollment cancelled.', 'info');
      onNavigate('student-dashboard');
    } catch (err) {
      showNotification(err.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  const handleEarnCourseCertificate = async (cid, cname) => {
    if (certifiedCourseIds.includes(cid)) {
      showNotification(`Certificate already generated for ${cname}! Navigating to your certifications...`, 'info');
      onNavigate('certificates');
      return;
    }

    setLoading(true);
    try {
      await API.generateCertificate(cid);
      showNotification(`Certificate generated successfully for ${cname}!`, 'success');
      await loadPlayerData(true);
      onNavigate('certificates');
    } catch (err) {
      const errMessage = err.message || '';
      const errResponseData = err.response?.data;
      const errResponseError = typeof errResponseData === 'object' ? errResponseData?.error || errResponseData?.message || '' : '';
      const errResponseStr = typeof errResponseData === 'string' ? errResponseData : '';
      
      const combinedErrorStr = `${errMessage} ${errResponseError} ${errResponseStr}`.toLowerCase();
      
      if (combinedErrorStr.includes('already generated') || combinedErrorStr.includes('already_generated')) {
        showNotification(`Certificate already generated for ${cname}! Navigating to your certifications...`, 'info');
        onNavigate('certificates');
      } else {
        showNotification(errResponseError || errResponseStr || errMessage || `Failed to generate certificate for ${cname}`, 'danger');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVideoSelect = (video, submodule, isCompleted) => {
    setActiveItem(video);
    setActiveItemType('video');
    setActiveSubModule(submodule);
    setItemCompleted(isCompleted);
  };

  const handleAssignmentSelect = (assignment, isCompleted) => {
    setActiveItem(assignment);
    const isQuiz = Array.isArray(assignment?.questions) && assignment.questions.length > 0;
    setActiveItemType(isQuiz ? 'quiz' : 'assignment');
    setActiveSubModule(null);
    setItemCompleted(isCompleted);
    setSubmissionText('');
  };

  const handleSaveNote = async (e) => {
    e.preventDefault();
    if (!newNoteText.trim()) {
      showNotification('Note text cannot be empty!', 'warning');
      return;
    }
    if (!activeItem || activeItemType !== 'video') {
      showNotification('Please select a video lesson to attach your note/doubt!', 'warning');
      return;
    }

    const firstCourseId = isVirtual ? selectedCourse.courses[0]?._id : courseId;
    if (!firstCourseId) return;

    setSavingNote(true);
    try {
      await API.createNote(firstCourseId, activeItem._id, newNoteText.trim());
      showNotification('Note / Doubt saved successfully!', 'success');
      setNewNoteText('');
      
      // Reload notes list
      const notesRes = await API.getNotesForCourse(firstCourseId);
      const notesData = Array.isArray(notesRes) ? notesRes : (notesRes?.data || []);
      setNotes(notesData);
    } catch (err) {
      showNotification('Failed to save note: ' + err.message, 'danger');
    } finally {
      setSavingNote(false);
    }
  };

  const handleJumpToVideo = (videoId) => {
    for (const m of modules) {
      for (const sm of m.submodules) {
        const foundVid = sm.videos.find(v => v._id === videoId);
        if (foundVid) {
          handleVideoSelect(foundVid, sm, sm.isCompleted);
          setSelectedModuleId(m._id);
          const viewer = document.getElementById('player-content-viewer');
          if (viewer) {
            viewer.scrollIntoView({ behavior: 'smooth' });
          }
          return;
        }
      }
    }
    showNotification('Attached lesson video not found in this course syllabus.', 'warning');
  };

  const toggleVideoComplete = async () => {
    // Find course enrollment that owns this submodule
    const enrollId = modules.find(m => m.submodules.some(sm => sm._id === activeSubModule._id))?.enrollId;
    if (!enrollId) return;

    setLoading(true);
    try {
      await API.updateEnrollmentProgress(enrollId, activeSubModule._id);
      showNotification('Progress updated successfully!', 'success');
      await loadPlayerData(true);
      setItemCompleted(!itemCompleted);
    } catch (e) {
      showNotification(e.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  const submitQuizAssessment = async () => {
    if (!activeItem || !activeItem.questions) return;
    
    const totalQuestions = activeItem.questions.length;
    const answeredCount = Object.keys(selectedAnswers).length;
    if (answeredCount < totalQuestions) {
      showNotification(`Please answer all ${totalQuestions} objective questions before submitting.`, 'warning');
      return;
    }

    // Verify subjective question if present
    if (activeItem.interviewQuestion && !submissionText.trim()) {
      showNotification('Please enter a response for the subjective interview question.', 'warning');
      return;
    }

    // Calculate score
    let correctCount = 0;
    activeItem.questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctAnswer) {
        correctCount++;
      }
    });

    // Set graded state
    setQuizChecked(true);

    let enrollId = activeItem.enrollId;
    if (!enrollId) {
      enrollId = modules.find(m => m.assignments.some(a => a._id === activeItem._id))?.enrollId;
    }
    if (!enrollId) {
      const targetCourseId = getValId(activeItem.courseId);
      if (targetCourseId) {
        enrollId = enrollments.find(e => getValId(e.courseId) === targetCourseId)?._id;
      }
    }
    if (!enrollId) {
      enrollId = enrollments[0]?._id;
    }

    if (!enrollId) {
      showNotification('No active enrollment found for submission!', 'danger');
      return;
    }

    setLoading(true);
    try {
      await API.updateEnrollmentProgress(enrollId, activeItem._id);
      showNotification(`Assessment submitted! Score: ${correctCount}/${totalQuestions} correct.`, 'success');
      setItemCompleted(true);
      await loadPlayerData(true);
    } catch (e) {
      showNotification(e.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  const submitAssignmentText = async () => {
    if (!submissionText.trim()) {
      showNotification('Please enter a submission answer!', 'warning');
      return;
    }

    let enrollId = activeItem.enrollId;
    if (!enrollId) {
      enrollId = modules.find(m => m.assignments.some(a => a._id === activeItem._id))?.enrollId;
    }
    if (!enrollId) {
      const targetCourseId = getValId(activeItem.courseId);
      if (targetCourseId) {
        enrollId = enrollments.find(e => getValId(e.courseId) === targetCourseId)?._id;
      }
    }
    if (!enrollId) {
      enrollId = enrollments[0]?._id;
    }

    if (!enrollId) {
      showNotification('No active enrollment found for submission!', 'danger');
      return;
    }

    setLoading(true);
    try {
      await API.updateEnrollmentProgress(enrollId, activeItem._id);
      showNotification('Assignment submitted and progress updated successfully!', 'success');
      setSubmissionText('');
      setItemCompleted(true);
      await loadPlayerData(true);
    } catch (e) {
      showNotification(e.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  const getYoutubeEmbedUrl = (videoUrl) => {
    let embedUrl = videoUrl;
    if (videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be') || videoUrl.includes('youtube.com/embed/')) {
      if (!videoUrl.includes('/embed/')) {
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
        const match = videoUrl.match(regExp);
        if (match && match[2].length === 11) {
          embedUrl = `https://www.youtube.com/embed/${match[2]}`;
        }
      }
    }
    return embedUrl;
  };

  if (loadingLocal) {
    return (
      <div>
        <div className="container" style={{ marginTop: '20px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="skeleton-base skeleton-button" style={{ width: '130px', height: '32px' }}></div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <div className="skeleton-base skeleton-button" style={{ width: '110px', height: '32px' }}></div>
          </div>
        </div>

        <div className="course-player-container">
          {/* Left accordion syllabus skeleton */}
          <div className="player-sidebar skeleton-sidebar">
            <div className="skeleton-base skeleton-title" style={{ width: '80%', height: '22px', marginBottom: '12px' }}></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <div className="skeleton-base" style={{ flexGrow: 1, height: '8px', borderRadius: '4px' }}></div>
              <div className="skeleton-base" style={{ width: '30px', height: '12px' }}></div>
            </div>
            <div className="skeleton-base" style={{ height: '36px', borderRadius: '8px', width: '100%', marginBottom: '16px' }}></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="skeleton-table-row" style={{ height: '40px', padding: 0, border: 'none', borderBottom: '1px solid var(--border-gray)' }}>
                  <div className="skeleton-base skeleton-table-cell" style={{ width: '70%', height: '14px' }}></div>
                  <div className="skeleton-base skeleton-circle" style={{ width: '18px', height: '18px' }}></div>
                </div>
              ))}
            </div>
          </div>

          {/* Right content player panel skeleton */}
          <div className="player-main" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="skeleton-base" style={{ width: '100%', height: '380px', borderRadius: 'var(--border-radius-md)' }}></div>
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '24px' }}>
              <div className="skeleton-base skeleton-title" style={{ width: '40%', height: '22px' }}></div>
              <div className="skeleton-base skeleton-text" style={{ width: '25%', height: '12px', marginBottom: '8px' }}></div>
              <div className="skeleton-base skeleton-text" style={{ width: '90%' }}></div>
              <div className="skeleton-base skeleton-text-short" style={{ width: '60%' }}></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="container" style={{ marginTop: '20px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('student-dashboard')}>
          <i className="fa-solid fa-arrow-left"></i> Back to Dashboard
        </button>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button className="btn btn-secondary btn-sm" onClick={handleCancelEnrollment}>
            <i className="fa-solid fa-ban"></i> Cancel Course
          </button>
          {currentCourses.map(c => {
            const enroll = enrollments.find(e => getValId(e.courseId) === c._id);
            const rawCourseProgress = enroll ? (enroll.progressPercentage !== undefined ? enroll.progressPercentage : (enroll.progress || 0)) : 0;
            const courseProgress = Math.min(100, Math.max(0, Math.round(rawCourseProgress)));
            const isCourseComplete = courseProgress >= 100;
            const hasCert = certifiedCourseIds.includes(c._id);
            
            if (!isCourseComplete) return null;
            
            return (
              <button 
                key={c._id}
                className={`btn ${hasCert ? 'btn-secondary' : 'btn-primary'} btn-sm`} 
                onClick={() => handleEarnCourseCertificate(c._id, c.name)}
                style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                {hasCert ? (
                  <>
                    <i className="fa-solid fa-medal" style={{ color: '#f59e0b' }}></i>
                    View {c.name} Certificate
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-graduation-cap"></i>
                    Claim {c.name} Certificate
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="course-player-container">
        {/* Left accordion syllabus */}
        <div className="player-sidebar">
          <div className="player-sidebar-header">
            <h3 style={{ fontSize: '15px', marginBottom: '8px', fontWeight: 700 }}>{courseTitle}</h3>
            <div className="progress-section">
              <div className="progress-track">
                <div className="progress-bar" style={{ width: `${progress}%` }}></div>
              </div>
              <span className="progress-percentage">{progress}%</span>
            </div>
            {modules.length > 0 && (
              <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '4px', textAlign: 'left' }}>
                <label htmlFor="player-module-select" style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>
                  Select Module:
                </label>
                <select 
                  id="player-module-select"
                  className="input-control"
                  style={{ width: '100%', padding: '8px', fontSize: '13px', borderRadius: '8px', border: '1px solid var(--border-gray)', cursor: 'pointer' }}
                  value={selectedModuleId}
                  onChange={(e) => setSelectedModuleId(e.target.value)}
                >
                  {modules.map(m => (
                    <option key={m._id} value={m._id}>{m.name}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <div className="player-sections">
            {modules.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>No modules loaded yet.</p>
            ) : (
              modules.filter(m => m._id === selectedModuleId).map(m => {
                const isCollapsed = !openModules[m._id];
                
                let displayName = m.name;
                if (displayName.toLowerCase().endsWith(' module')) {
                  displayName = displayName.substring(0, displayName.length - 7);
                }

                const isModuleCompleted = 
                  (m.submodules.length > 0 || m.assignments.length > 0) &&
                  m.submodules.every(sm => sm.isCompleted) && 
                  m.assignments.every(a => a.isCompleted);

                return (
                  <div key={m._id} className="module-section">
                    <div 
                      className={`module-header ${isModuleCompleted ? 'completed' : ''}`} 
                      onClick={() => setOpenModules(prev => ({ ...prev, [m._id]: !prev[m._id] }))}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {displayName}
                        {isModuleCompleted && (
                          <i className="fa-solid fa-circle-check" style={{ color: '#10b981' }}></i>
                        )}
                      </span>
                      <i className={`fa-solid ${isCollapsed ? 'fa-chevron-right' : 'fa-chevron-down'}`} style={{ fontSize: '11px', color: isModuleCompleted ? '#10b981' : 'inherit' }}></i>
                    </div>
                    <div className="submodule-list" style={{ display: isCollapsed ? 'none' : 'flex' }}>
                      {m.notes && (
                        <div className="module-notes-panel" style={{ 
                          width: '100%',
                          padding: '10px', 
                          background: 'rgba(124, 58, 237, 0.05)', 
                          border: '1px solid rgba(124, 58, 237, 0.15)', 
                          borderRadius: 'var(--border-radius-sm)', 
                          marginBottom: '12px', 
                          fontSize: '12px',
                          textAlign: 'left'
                        }}>
                          <strong style={{ display: 'block', color: 'var(--primary-purple)', marginBottom: '4px' }}>
                            <i className="fa-solid fa-note-sticky" style={{ marginRight: '6px' }}></i> Module Notes
                          </strong>
                          <div style={{ color: 'var(--text-muted)', lineHeight: 1.4, whiteSpace: 'pre-line' }}>{m.notes}</div>
                        </div>
                      )}
                      {/* Level 2 SubModules Accordions */}
                      {m.submodules.map(sm => {
                        const isSubCollapsed = !openSubModules[sm._id];
                        return (
                          <div key={sm._id} className="submodule-section" style={{ width: '100%', borderLeft: '2px solid rgba(124, 58, 237, 0.2)', marginLeft: '8px', paddingLeft: '8px', marginBottom: '8px' }}>
                            <div 
                              className="submodule-header"
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenSubModules(prev => ({ ...prev, [sm._id]: !prev[sm._id] }));
                              }}
                              style={{ 
                                display: 'flex', 
                                justifyContent: 'space-between', 
                                alignItems: 'center', 
                                padding: '6px 8px', 
                                cursor: 'pointer',
                                borderRadius: 'var(--border-radius-sm)',
                                background: 'rgba(255, 255, 255, 0.2)',
                                fontSize: '13px',
                                fontWeight: 600,
                                color: 'var(--text-dark)'
                              }}
                            >
                              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <i className="fa-solid fa-folder-open" style={{ color: 'var(--primary-purple)', fontSize: '12px' }}></i>
                                {sm.name}
                              </span>
                              <i className={`fa-solid ${isSubCollapsed ? 'fa-chevron-right' : 'fa-chevron-down'}`} style={{ fontSize: '9px' }}></i>
                            </div>
                            
                            <div 
                              className="videos-list" 
                              style={{ 
                                display: isSubCollapsed ? 'none' : 'flex',
                                flexDirection: 'column',
                                gap: '4px',
                                marginTop: '4px',
                                paddingLeft: '12px'
                              }}
                            >
                              {sm.videos.map(v => (
                                <div 
                                  key={v._id} 
                                  className={`submodule-item ${activeItem?._id === v._id ? 'active' : ''}`}
                                  onClick={() => handleVideoSelect(v, sm, sm.isCompleted)}
                                  style={{ padding: '6px 8px', fontSize: '12px' }}
                                >
                                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <i className="fa-solid fa-play-circle" style={{ color: 'var(--primary-purple)', fontSize: '13px' }}></i>
                                    {v.title}
                                  </span>
                                  <i 
                                    className={sm.isCompleted ? 'fa-solid fa-circle-check' : 'fa-regular fa-circle'} 
                                    style={{ color: sm.isCompleted ? '#10b981' : 'var(--text-muted)' }}
                                  ></i>
                                </div>
                              ))}
                              {sm.videos.length === 0 && (
                                <div style={{ fontSize: '11px', color: 'var(--text-muted)', padding: '4px' }}>No videos in this submodule.</div>
                              )}
                            </div>
                          </div>
                        );
                      })}

                      {/* Level 2 Module Assignments */}
                      {m.assignments.length > 0 && (
                        <div style={{ width: '100%', marginTop: '8px' }}>
                          <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#d97706', paddingLeft: '8px', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                            Module Assignments
                          </div>
                          {m.assignments.map(a => (
                            <div 
                              key={a._id} 
                              className={`submodule-item ${activeItem?._id === a._id ? 'active' : ''}`}
                              onClick={() => handleAssignmentSelect(a, a.isCompleted)}
                              style={{ padding: '6px 8px', fontSize: '12px', marginLeft: '8px' }}
                            >
                              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <i className="fa-solid fa-file-signature" style={{ color: '#d97706', fontSize: '13px' }}></i>
                                {a.title}
                              </span>
                              <i 
                                className={a.isCompleted ? 'fa-solid fa-circle-check' : 'fa-regular fa-circle'} 
                                style={{ color: a.isCompleted ? '#10b981' : 'var(--text-muted)' }}
                              ></i>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {/* Level 2 Course Final Assignments */}
            {finalAssignments.length > 0 && (
              <div className="module-section" style={{ borderTop: '1px dashed var(--border-gray)', marginTop: '16px', paddingTop: '16px' }}>
                <div className="module-header" style={{ background: 'rgba(217, 119, 6, 0.05)', borderColor: '#d97706' }}>
                  <span style={{ color: '#d97706', fontWeight: 'bold' }}>
                    <i className="fa-solid fa-graduation-cap" style={{ marginRight: '8px' }}></i>
                    Final Assignments
                  </span>
                </div>
                <div className="submodule-list" style={{ display: 'flex', flexDirection: 'column', padding: '8px' }}>
                  {finalAssignments.map(fa => (
                    <div 
                      key={fa._id} 
                      className={`submodule-item ${activeItem?._id === fa._id ? 'active' : ''}`}
                      onClick={() => handleAssignmentSelect(fa, fa.isCompleted)}
                      style={{ padding: '6px 8px', fontSize: '12px' }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <i className="fa-solid fa-trophy" style={{ color: '#d97706', fontSize: '13px' }}></i>
                        {fa.title}
                      </span>
                      <i 
                        className={fa.isCompleted ? 'fa-solid fa-circle-check' : 'fa-regular fa-circle'} 
                        style={{ color: fa.isCompleted ? '#10b981' : 'var(--text-muted)' }}
                      ></i>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right content player panel */}
        <div className="player-main">
          <div className="video-container" id="player-content-viewer">
            {!activeItem ? (
              <div className="video-placeholder">
                <div className="video-placeholder-icon"><i className="fa-solid fa-book-open-reader"></i></div>
                <h3>Select a sub-module from the syllabus</h3>
                <p>Click modules and items to view material, play videos, and complete tasks.</p>
              </div>
            ) : activeItemType === 'video' ? (
              getYoutubeEmbedUrl(activeItem.videoUrl) ? (
                <iframe 
                  className="video-player-frame" 
                  src={getYoutubeEmbedUrl(activeItem.videoUrl)} 
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                  allowFullScreen
                  title={activeItem.title}
                  style={{ width: '100%', height: '380px', border: 'none', borderRadius: 'var(--border-radius-md)' }}
                ></iframe>
              ) : (
                <video 
                  className="video-player-frame" 
                  src={activeItem.videoUrl} 
                  controls 
                  style={{ width: '100%', height: '380px', borderRadius: 'var(--border-radius-md)' }}
                ></video>
              )
            ) : null}

            {activeItem && (
              <div className="notes-panel" style={{ marginTop: '20px', padding: '16px', background: 'rgba(255,255,255,0.8)', borderRadius: '8px', border: '1px solid var(--border-gray)' }}>
                <h4 style={{ marginBottom: '12px', fontSize: '1.1rem', fontWeight: '600' }}>Notes & Doubts</h4>
                {notes.filter(n => n.videoId === activeItem._id).map((note, idx) => (
                  <div key={idx} style={{ marginBottom: '8px', padding: '8px', background: '#f9f9f9', borderRadius: '4px' }}>
                    <p style={{ margin: 0, fontSize: '0.9rem' }}>{note.text}</p>
                  </div>
                ))}
                <form onSubmit={handleSaveNote} style={{ display: 'flex', marginTop: '12px', gap: '8px' }}>
                  <input
                    type="text"
                    value={newNoteText}
                    onChange={e => setNewNoteText(e.target.value)}
                    placeholder="Add a note..."
                    style={{ flexGrow: 1, padding: '6px 8px', borderRadius: '4px', border: '1px solid var(--border-gray)' }}
                  />
                  <button type="submit" disabled={savingNote} className="btn btn-primary btn-sm">
                    {savingNote ? 'Saving...' : 'Save'}
                  </button>
                </form>
              </div>
            )}

            {/* Assignment / Quiz / Assessment workspace */}
{activeItem && (
  <>
    {/* Quiz Workspace */}
    {activeItemType === 'quiz' && activeItem?.questions?.length > 0 && (
      <div className="quiz-workspace-card" style={{ 
        background: 'rgba(255, 255, 255, 0.6)', 
        backdropFilter: 'blur(10px)',
        border: '1px solid var(--border-gray)',
        borderRadius: 'var(--border-radius-md)',
        padding: '28px',
        textAlign: 'left',
        boxShadow: '0 8px 32px rgba(0,0,0,0.03)',
        width: '100%',
        boxSizing: 'border-box'
      }}>
        <style>{`
          .quiz-option-hoverable:hover {
            border-color: var(--primary-purple) !important;
            background: rgba(124, 58, 237, 0.02) !important;
            transform: translateY(-1px);
          }
        `}</style>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px', borderBottom: '1px solid var(--border-gray)', paddingBottom: '16px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '10px',
            background: 'rgba(217,119,6,0.1)',
            color: '#d97706',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.25rem'
          }}>
            <i className="fa-solid fa-square-poll-vertical"></i>
          </div>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: 0 }}>{activeItem.title}</h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>Interactive Quiz & Assessment</p>
          </div>
        </div>

        {/* Objective Questions List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', marginBottom: '24px' }}>
          {Array.isArray(activeItem.questions) && activeItem.questions.map((q, qIdx) => {
            const selectedOpt = selectedAnswers[qIdx];
            const isGraded = quizChecked || itemCompleted;

            return (
              <div key={qIdx} className="quiz-question-block" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-dark)', margin: 0 }}>
                  {qIdx + 1}. {q.question}
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingLeft: '4px' }}>
                  {q.options.map((opt, optIdx) => {
                    const isSelected = selectedOpt === opt;
                    const isCorrectOpt = opt === q.correctAnswer;
                    let optStyle = {
                      padding: '12px 16px',
                      borderRadius: '8px',
                      border: '1.5px solid var(--border-gray)',
                      background: '#ffffff',
                      cursor: isGraded ? 'default' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      transition: '0.2s all ease',
                      fontSize: '13px',
                      fontWeight: 500
                    };
                    let badgeIcon = null;
                    if (isGraded) {
                      if (isCorrectOpt) {
                        optStyle.background = '#ecfdf5';
                        optStyle.borderColor = '#10b981';
                        optStyle.color = '#065f46';
                        badgeIcon = <i className="fa-solid fa-circle-check" style={{ color: '#10b981', fontSize: '16px' }}></i>;
                      } else if (isSelected) {
                        optStyle.background = '#fef2f2';
                        optStyle.borderColor = '#ef4444';
                        optStyle.color = '#991b1b';
                        badgeIcon = <i className="fa-solid fa-circle-xmark" style={{ color: '#ef4444', fontSize: '16px' }}></i>;
                      } else {
                        optStyle.opacity = 0.6;
                      }
                    } else if (isSelected) {
                      optStyle.borderColor = 'var(--primary-purple)';
                      optStyle.background = 'rgba(124, 58, 237, 0.04)';
                      optStyle.fontWeight = 600;
                    }
                    return (
                      <div
                        key={optIdx}
                        onClick={() => {
                          if (isGraded) return;
                          setSelectedAnswers(prev => ({ ...prev, [qIdx]: opt }));
                        }}
                        style={optStyle}
                        className={!isGraded ? "quiz-option-hoverable" : ""}
                      >
                        <span>{opt}</span>
                        {badgeIcon}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Subjective Interview Question (Final Assessments only) */}
        {activeItem.interviewQuestion && (
          <div style={{
            marginTop: '28px',
            borderTop: '1px dashed var(--border-gray)',
            paddingTop: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}>
            <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-dark)', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
              <i className="fa-solid fa-clipboard-question" style={{ color: '#d97706' }}></i> Subjective Interview Challenge:
            </h4>
            <div style={{
              background: 'rgba(217, 119, 6, 0.03)',
              borderLeft: '4px solid #d97706',
              padding: '14px',
              fontSize: '13px',
              color: 'var(--text-muted)',
              borderRadius: '0 8px 8px 0',
              lineHeight: 1.5
            }}>
              {activeItem.interviewQuestion}
            </div>
            <textarea
              className="input-control"
              placeholder={itemCompleted ? "Your response has been submitted." : "Type your detailed answer response here..."}
              value={submissionText}
              onChange={e => setSubmissionText(e.target.value)}
              disabled={itemCompleted}
              style={{
                width: '100%',
                height: '110px',
                padding: '12px',
                fontFamily: 'inherit',
                fontSize: '13px',
                boxSizing: 'border-box'
              }}
            ></textarea>
          </div>
        )}

        {/* Submit Panel */}
        <div style={{
          marginTop: '28px',
          borderTop: '1px solid var(--border-gray)',
          paddingTop: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <div>
            {itemCompleted ? (
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#10b981', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <i className="fa-solid fa-circle-check"></i> Assessment Completed!
              </span>
            ) : (
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                Answer all questions to submit.
              </span>
            )}
          </div>
          {!itemCompleted && (
            <button className="btn btn-primary" onClick={submitQuizAssessment}>Submit Assessment</button>
          )}
        </div>
      </div>
    )}
    {/* Assignment Workspace */}
    {activeItemType === 'assignment' && (
      <div className="video-placeholder" style={{ background: 'rgba(217,119,6,0.02)', border: '1px dashed #d97706', padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div className="video-placeholder-icon" style={{ color: '#d97706' }}>
          <i className="fa-solid fa-scroll"></i>
        </div>
        <textarea
          className="input-control"
          placeholder={itemCompleted ? "Your response has been submitted." : "Paste your answer or submission details here..."}
          value={submissionText}
          onChange={e => setSubmissionText(e.target.value)}
          disabled={itemCompleted}
          style={{ width: '80%', maxWidth: '500px', height: '100px', padding: '10px', marginBottom: '12px', fontFamily: 'inherit' }}
        ></textarea>
        {!itemCompleted && (
          <button className="btn btn-primary" onClick={submitAssignmentText}>Submit Assignment</button>
        )}
      </div>
    )}
  </>
)}
          </div>

          {/* content descriptions and toggles */}
          {activeItem && (
            <div className="glass-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <div>
                  <h2 style={{ fontSize: '1.25rem' }}>{activeItem.title}</h2>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    {activeItemType === 'video' ? (
                      <><i className="fa-solid fa-video" style={{ color: 'var(--primary-purple)', marginRight: '4px' }}></i> Video tutorial ({activeItem.duration || 'N/A'})</>
                    ) : (
                      <><i className="fa-solid fa-file-signature" style={{ color: '#d97706', marginRight: '4px' }}></i> Assignment task (Max marks: {activeItem.maxMarks || 100})</>
                    )}
                  </span>
                </div>
                <div>
                  {activeItemType === 'video' ? (
                    <button 
                      className={`btn ${itemCompleted ? 'btn-secondary' : 'btn-primary'} btn-sm`}
                      onClick={toggleVideoComplete}
                    >
                      {itemCompleted ? <><i className="fa-solid fa-xmark"></i> Mark Incomplete</> : <><i className="fa-solid fa-check"></i> Mark Completed</>}
                    </button>
                  ) : (
                    <span style={{ fontSize: '13px', fontWeight: 'bold', color: itemCompleted ? '#10b981' : 'var(--text-muted)' }}>
                      {itemCompleted ? (
                        <span><i className="fa-solid fa-circle-check"></i> Solution Submitted</span>
                      ) : 'Status: Pending Submit'}
                    </span>
                  )}
                </div>
              </div>
              
              <div style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: 1.6 }}>
                {activeItemType === 'video' 
                  ? 'Watch the video lesson. Toggle completion on this module topic once you have understood the concepts.'
                  : (activeItem.description || 'Complete the assignment questions and submit them to your instructor.')
                }
              </div>
            </div>
          )}

          {/* Notes & Doubts Panel (Only active when a video is loaded) */}
          {activeItem && activeItemType === 'video' && (
            <div className="glass-card" style={{ marginTop: '20px', textAlign: 'left' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--primary-purple)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <i className="fa-solid fa-note-sticky"></i> Notes & Doubts for this Lesson
              </h3>
              
              <form onSubmit={handleSaveNote} style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                <textarea 
                  className="input-control" 
                  placeholder="Take a personal note or ask a doubt for this video tutorial..."
                  value={newNoteText}
                  onChange={(e) => setNewNoteText(e.target.value)}
                  disabled={savingNote}
                  style={{ width: '100%', height: '70px', padding: '10px', boxSizing: 'border-box', fontFamily: 'inherit', resize: 'vertical' }}
                />
                <button type="submit" className="btn btn-primary btn-sm" disabled={savingNote || !newNoteText.trim()} style={{ alignSelf: 'flex-start' }}>
                  {savingNote ? 'Saving...' : 'Save Note / Ask Doubt'}
                </button>
              </form>

              <div style={{ borderTop: '1px solid var(--border-gray)', paddingTop: '16px' }}>
                <h4 style={{ fontSize: '13px', fontWeight: 700, marginBottom: '12px', color: 'var(--text-dark)' }}>
                  Your Saved Notes ({notes.filter(n => (typeof n.videoId === 'object' ? n.videoId?._id : n.videoId) === activeItem._id).length})
                </h4>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '200px', overflowY: 'auto', paddingRight: '4px' }}>
                  {notes.filter(n => (typeof n.videoId === 'object' ? n.videoId?._id : n.videoId) === activeItem._id).length === 0 ? (
                    <p style={{ color: 'var(--text-muted)', fontSize: '12px', fontStyle: 'italic', margin: 0 }}>
                      No notes logged for this video yet. Write one above!
                    </p>
                  ) : (
                    notes.filter(n => (typeof n.videoId === 'object' ? n.videoId?._id : n.videoId) === activeItem._id).map(n => (
                      <div key={n._id} style={{ padding: '10px', background: 'rgba(0,0,0,0.02)', border: '1px solid var(--border-gray)', borderRadius: 'var(--border-radius-sm)', fontSize: '13px' }}>
                        <div style={{ color: 'var(--text-dark)', whiteSpace: 'pre-wrap', lineHeight: 1.4 }}>{n.text}</div>
                        <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '6px', display: 'flex', justifyContent: 'space-between' }}>
                          <span>Logged: {n.createdAt ? new Date(n.createdAt).toLocaleDateString() : 'N/A'}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* All Course Notes Tab (Collapsible List of all notes logged across the course) */}
          <div className="glass-card" style={{ marginTop: '20px', textAlign: 'left' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-dark)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <i className="fa-solid fa-folder-open" style={{ color: 'var(--primary-purple)' }}></i> Notes logged in this Course ({notes.length})
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '300px', overflowY: 'auto', paddingRight: '4px' }}>
              {notes.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '12px', fontStyle: 'italic', margin: 0 }}>
                  You haven't logged any notes or doubts in this course yet.
                </p>
              ) : (
                notes.map(n => {
                  const vidId = typeof n.videoId === 'object' ? n.videoId?._id : n.videoId;
                  const vidTitle = typeof n.videoId === 'object' ? n.videoId?.title : 'Attached Video';
                  const isCurrent = activeItem && activeItem._id === vidId;
                  
                  return (
                    <div 
                      key={n._id} 
                      style={{ 
                        padding: '12px', 
                        background: isCurrent ? 'rgba(124, 58, 237, 0.03)' : 'rgba(0,0,0,0.01)', 
                        border: isCurrent ? '1px solid var(--primary-purple)' : '1px solid var(--border-gray)', 
                        borderRadius: 'var(--border-radius-sm)', 
                        fontSize: '13px' 
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px', gap: '12px' }}>
                        <span 
                          onClick={() => handleJumpToVideo(vidId)}
                          style={{ fontSize: '11px', color: 'var(--primary-purple)', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                          title="Jump to this Video lesson"
                        >
                          <i className="fa-solid fa-circle-play"></i> {vidTitle}
                        </span>
                        <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                          {n.createdAt ? new Date(n.createdAt).toLocaleDateString() : ''}
                        </span>
                      </div>
                      <div style={{ color: 'var(--text-dark)', whiteSpace: 'pre-wrap', lineHeight: 1.4 }}>{n.text}</div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
