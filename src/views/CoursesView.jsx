import React, { useState, useEffect, useCallback } from 'react';
import API from '../api';

function classifyDepartment(dept) {
  if (!dept) return 'non-technical';
  const name = (dept.name || '').toLowerCase();
  const desc = (dept.description || '').toLowerCase();
  
  const nonTechKeywords = ['non-technical', 'non technical', 'nontech', 'non-tech', 'creative', 'soft skills', 'management', 'business'];
  if (nonTechKeywords.some(keyword => name.includes(keyword) || desc.includes(keyword))) {
    return 'non-technical';
  }

  const techKeywords = [
    'engineering', 'technical', 'tech', 'developer', 'code', 
    'programming', 'software', 'backend', 'frontend', 
    'full stack', 'fullstack', 'data', 'science', 'math', 
    'algorithms', 'computers'
  ];
  const isTech = techKeywords.some(keyword => name.includes(keyword) || desc.includes(keyword));
  return isTech ? 'technical' : 'non-technical';
}

function getValId(field) {
  if (!field) return null;
  return typeof field === 'object' ? field._id : field;
}

export default function CoursesView({ 
  user, 
  onNavigate, 
  setSelectedCourse, 
  setSelectedEnrollment, 
  categoryFilter, 
  setCategoryFilter,
  showNotification,
  setLoading 
}) {
  const [levelStack, setLevelStack] = useState([{ level: 'root', name: 'Courses', id: null }]);
  // Quiz state for assignments in CoursesView
  const [selectedAnswersAssignments, setSelectedAnswersAssignments] = useState({});
  const [quizCheckedAssignments, setQuizCheckedAssignments] = useState(false);
  const [loadingCurriculum, setLoadingCurriculum] = useState(false);
  
  // View states
  const [treeViewActive, setTreeViewActive] = useState(false);
  const [gridItems, setGridItems] = useState([]);
  
  // Syllabus Tree details
  const [treeTrackName, setTreeTrackName] = useState('');
  const [treeTrackId, setTreeTrackId] = useState('');
  const [treeCourses, setTreeCourses] = useState([]);
  const [treeProgress, setTreeProgress] = useState(0);
  const [isTreeEnrolled, setIsTreeEnrolled] = useState(false);
  const [enrollmentsMap, setEnrollmentsMap] = useState({});
  const [activeEnrollmentsList, setActiveEnrollmentsList] = useState([]);
  
  // Loaded syllabus contents
  const [syllabusModules, setSyllabusModules] = useState([]);
  const [selectedModuleId, setSelectedModuleId] = useState('');
  const [openModules, setOpenModules] = useState({});
  const [openSubModules, setOpenSubModules] = useState({});
  const [treeFinalAssignments, setTreeFinalAssignments] = useState([]);
  
  // Right detail panel state
  const [selectedItem, setSelectedItem] = useState(null); // video or assignment
  const [selectedItemType, setSelectedItemType] = useState(''); // 'video' or 'assignment'
  const [selectedSubModule, setSelectedSubModule] = useState(null); // parent submodule
  const [selectedCompleted, setSelectedCompleted] = useState(false);
  const [assignmentText, setAssignmentText] = useState('');
  const [aiCourseName, setAiCourseName] = useState('');
  const [generatingCourse, setGeneratingCourse] = useState(false);

  // Classification group helper
  const currentLevel = levelStack[levelStack.length - 1];

  // Helper to resolve enrollments map
  const fetchUserEnrollments = useCallback(async () => {
    if (!user) return {};
    try {
      const enrollments = await API.getMyEnrollments();
      const map = {};
      if (Array.isArray(enrollments)) {
        enrollments.forEach(en => {
          const cid = getValId(en.courseId);
          if (cid) map[cid] = en;
        });
      }
      return map;
    } catch (e) {
      console.error(e);
      return {};
    }
  }, [user]);

  // Main navigation function inside the hierarchy
  const navigateHierarchy = useCallback(async (parentId, targetType, parentName) => {
    setLoadingCurriculum(true);
    setTreeViewActive(false);
    setSelectedItem(null);
    setSelectedItemType('');

    // Maintain levelStack correctly
    setLevelStack(prev => {
      const exists = prev.some(item => item.id === parentId && item.level === targetType);
      if (exists) {
        // Truncate to this level
        const idx = prev.findIndex(item => item.id === parentId && item.level === targetType);
        return prev.slice(0, idx + 1);
      } else {
        return [...prev, { level: targetType, name: parentName, id: parentId }];
      }
    });

    try {
      if (targetType === 'category') {
        const [cats, depts] = await Promise.all([
          API.getCategories(),
          API.getDepartments()
        ]);
        const deptIds = depts.filter(d => classifyDepartment(d) === parentId).map(d => d._id);
        const filteredCats = cats.filter(c => deptIds.includes(getValId(c.departmentId)));
        setGridItems(filteredCats.map(c => ({ ...c, type: 'category', nextType: 'domain' })));

      } else if (targetType === 'domain') {
        const isLocal = localStorage.getItem('lms_api_env') === 'local';
        const domains = await API.getDomains(parentId);
        setGridItems(domains.map(d => ({ ...d, type: 'domain', nextType: isLocal ? 'track' : 'course' })));

      } else if (targetType === 'track') {
        const tracks = await API.getTracks(parentId);
        setGridItems(tracks.map(t => ({ ...t, type: 'track', nextType: 'course' })));

      } else if (targetType === 'course') {
        const courses = await API.getCourses(parentId);
        setTreeTrackName(parentName);
        setTreeTrackId(parentId);
        setTreeCourses(courses);
        setTreeViewActive(true);
        await loadSyllabusTree(courses, parentName, parentId);
      }
    } catch (err) {
      showNotification('Error loading hierarchy: ' + err.message, 'danger');
    } finally {
      setLoadingCurriculum(false);
    }
  }, [showNotification]);

  // Load syllabus tree details
  const loadSyllabusTree = async (courses, trackName, trackId) => {
    let enrollMap = {};
    let isEnrolled = false;
    let trackProgressVal = 0;
    let activeEnrollments = [];

    if (user) {
      try {
        enrollMap = await fetchUserEnrollments();
        activeEnrollments = courses.map(c => enrollMap[c._id]).filter(Boolean);
        isEnrolled = activeEnrollments.length > 0;
        
        if (isEnrolled && activeEnrollments.length > 0) {
          const sumProgress = activeEnrollments.reduce((sum, e) => {
            const raw = e.progressPercentage !== undefined ? e.progressPercentage : (e.progress || 0);
            return sum + Math.min(100, Math.max(0, Math.round(raw)));
          }, 0);
          trackProgressVal = Math.min(100, Math.round(sumProgress / activeEnrollments.length));
        }
      } catch (e) {
        console.error('Error fetching tree enrollments:', e);
      }
    }

    setEnrollmentsMap(enrollMap);
    setActiveEnrollmentsList(activeEnrollments);
    setIsTreeEnrolled(isEnrolled);
    setTreeProgress(trackProgressVal);

    // Fetch modules, submodules, final assignments, and details concurrently
    try {
      const allFinalAssignments = [];
      const courseDataList = await Promise.all(courses.map(async (c) => {
        const enroll = enrollMap[c._id] || { progress: 0, completedSubModules: [] };
        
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
        
        const modsDetailed = await Promise.all(mods.map(async (m) => {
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

          // Fetch videos for each submodule
          const submodulesWithVideos = await Promise.all(submodules.map(async (sm) => {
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

          const assignmentsDetailed = assignments.map(a => {
            const isCompleted = enroll.completedSubModules && enroll.completedSubModules.includes(a._id);
            return {
              ...a,
              isCompleted
            };
          });

          return {
            ...m,
            submodules: submodulesWithVideos,
            assignments: assignmentsDetailed
          };
        }));

        modsDetailed.sort((a, b) => (a.order || 0) - (b.order || 0));

        const finalAssignsDetailed = finalAssigns.map(fa => {
          const isCompleted = enroll.completedSubModules && enroll.completedSubModules.includes(fa._id);
          return {
            ...fa,
            isCompleted,
            courseId: c._id
          };
        });
        allFinalAssignments.push(...finalAssignsDetailed);

        return { course: c, modules: modsDetailed };
      }));

      // Flatten modules across courses in the track
      const allModules = [];
      courseDataList.forEach(data => {
        allModules.push(...data.modules);
      });
      setSyllabusModules(allModules);
      if (allModules.length > 0) {
        setSelectedModuleId(allModules[0]._id);
      }
      setTreeFinalAssignments(allFinalAssignments);

      // Auto-open modules
      const initialOpen = {};
      allModules.forEach(m => {
        initialOpen[m._id] = true;
      });
      setOpenModules(initialOpen);

      // Auto-open submodules
      const initialSubOpen = {};
      allModules.forEach(m => {
        m.submodules.forEach(sm => {
          initialSubOpen[sm._id] = true;
        });
      });
      setOpenSubModules(initialSubOpen);

    } catch (err) {
      showNotification('Error loading syllabus: ' + err.message, 'danger');
    }
  };

  const handleEnrollClick = async () => {
    if (!user) {
      showNotification('Please log in to enroll in courses!', 'warning');
      onNavigate('login');
      return;
    }

    if (isTreeEnrolled) {
      // Go directly to Course Player view
      setSelectedCourse({ _id: 'virtual-' + treeTrackId, name: treeTrackName, isVirtual: true, courses: treeCourses });
      setSelectedEnrollment({ _id: 'virtual-enroll-' + treeTrackId, isVirtual: true, enrollments: activeEnrollmentsList });
      onNavigate('course-player');
    } else {
      // Enroll in all track courses
      setLoading(true);
      try {
        await Promise.all(treeCourses.map(c => API.enrollInCourse(c._id).catch(() => {})));
        showNotification('Enrolled in course track successfully!', 'success');
        // Reload the tree view
        await loadSyllabusTree(treeCourses, treeTrackName, treeTrackId);
      } catch (err) {
        showNotification('Enrollment failed: ' + err.message, 'danger');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleVideoSelect = (video, submodule, isCompleted) => {
    setSelectedItem(video);
    setSelectedItemType('video');
    setSelectedSubModule(submodule);
    setSelectedCompleted(isCompleted);
  };

  const handleAssignmentSelect = (assignment, isCompleted) => {
    // Reset quiz state for new assignment
    setSelectedAnswersAssignments({});
    setQuizCheckedAssignments(false);
    setSelectedItem(assignment);
    setSelectedItemType('assignment');
    setSelectedSubModule(null);
    setSelectedCompleted(isCompleted);
    setAssignmentText('');
  };

  // Handle selecting a module that contains quiz questions
  const handleModuleSelect = (module) => {
    // Reset quiz state for new module quiz
    setSelectedAnswersAssignments({});
    setQuizCheckedAssignments(false);
    setSelectedItem(module);
    setSelectedItemType('moduleQuiz');
    setSelectedSubModule(null);
    setSelectedCompleted(false);
    setAssignmentText('');
  };

  const toggleVideoCompletion = async () => {
    if (!isTreeEnrolled) return;
    
    // Find matching course enrollment that owns this submodule
    let parentCourseId = null;
    if (selectedSubModule) {
      const parentModule = syllabusModules.find(m => m.submodules.some(sm => sm._id === selectedSubModule._id));
      if (parentModule) {
        parentCourseId = getValId(parentModule.courseId);
      }
    }
    if (!parentCourseId) {
      parentCourseId = treeCourses[0]?._id; // fallback
    }

    const enrollment = activeEnrollmentsList.find(e => getValId(e.courseId) === parentCourseId) || activeEnrollmentsList[0];
    
    if (!enrollment) {
      showNotification('No active enrollment found!', 'danger');
      return;
    }

    setLoading(true);
    try {
      await API.updateEnrollmentProgress(enrollment._id, selectedSubModule._id);
      showNotification('Progress updated successfully!', 'success');
      // Reload tree
      await loadSyllabusTree(treeCourses, treeTrackName, treeTrackId);
      setSelectedCompleted(!selectedCompleted);
    } catch (e) {
      showNotification(e.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  const submitAssignment = async () => {
    if (!assignmentText.trim()) {
      showNotification('Please enter a submission answer!', 'warning');
      return;
    }

    let enrollment = null;
    if (selectedItem.courseId) {
      const targetCourseId = getValId(selectedItem.courseId);
      enrollment = activeEnrollmentsList.find(e => getValId(e.courseId) === targetCourseId);
    } else if (selectedItem.moduleId) {
      const mod = syllabusModules.find(m => m._id === selectedItem.moduleId);
      if (mod) {
        const targetCourseId = getValId(mod.courseId);
        enrollment = activeEnrollmentsList.find(e => getValId(e.courseId) === targetCourseId);
      }
    }
    
    if (!enrollment) {
      const parentCourseId = treeCourses[0]?._id;
      enrollment = activeEnrollmentsList.find(e => getValId(e.courseId) === parentCourseId) || activeEnrollmentsList[0];
    }

    if (!enrollment) {
      showNotification('No active enrollment found!', 'danger');
      return;
    }

    setLoading(true);
    try {
      await API.updateEnrollmentProgress(enrollment._id, selectedItem._id);
      showNotification('Assignment submitted and progress updated successfully!', 'success');
      setAssignmentText('');
      setSelectedCompleted(true);
      await loadSyllabusTree(treeCourses, treeTrackName, treeTrackId);
    } catch (e) {
      showNotification(e.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateAICourse = async (e) => {
    e.preventDefault();
    if (!aiCourseName.trim()) {
      showNotification('Please enter a course name!', 'warning');
      return;
    }
    
    let domainId = null;
    if (currentLevel.level === 'domain') {
      domainId = currentLevel.id;
    } else if (currentLevel.level === 'track') {
      const domainCrumb = levelStack.find(crumb => crumb.level === 'domain');
      if (domainCrumb) domainId = domainCrumb.id;
    }

    if (!domainId) {
      showNotification('Could not resolve Domain ID for generation.', 'danger');
      return;
    }

    setGeneratingCourse(true);
    setLoading(true);
    try {
      await API.adminGenerateCourse(aiCourseName, domainId);
      showNotification('Course successfully generated and saved by AI!', 'success');
      setAiCourseName('');
      
      // Refresh current hierarchy level to show the new course
      if (currentLevel.level === 'domain') {
        const isLocal = localStorage.getItem('lms_api_env') === 'local';
        await navigateHierarchy(currentLevel.id, isLocal ? 'track' : 'course', currentLevel.name);
      } else {
        await navigateHierarchy(currentLevel.id, currentLevel.level, currentLevel.name);
      }
    } catch (err) {
      const errData = err.response?.data;
      const errMsg = typeof errData === 'object' ? errData?.error || errData?.message || err.message : err.message;
      showNotification('Failed to generate course: ' + errMsg, 'danger');
    } finally {
      setGeneratingCourse(false);
      setLoading(false);
    }
  };

  // Helper to load root level
  const loadRoot = useCallback(() => {
    setTreeViewActive(false);
    setSelectedItem(null);
    setSelectedItemType('');
    setLevelStack([{ level: 'root', name: 'Courses', id: null }]);
  }, []);

  // Sync category filter from home clicks
  useEffect(() => {
    if (categoryFilter) {
      const filter = categoryFilter;
      setCategoryFilter(null); // consume it
      const name = filter === 'technical' ? 'Technical' : 'Non-Technical';
      setLevelStack([{ level: 'root', name: 'Courses', id: null }]);
      navigateHierarchy(filter, 'category', name);
    } else if (levelStack.length === 1 && levelStack[0].level === 'root') {
      // populate root items
      setGridItems([
        {
          _id: 'technical',
          name: 'Technical',
          type: 'root',
          nextType: 'category',
          description: 'Explore web development, software engineering, algorithms, cyber security, cloud platforms, and core engineering tracks.',
          gradient: 'linear-gradient(135deg, #1e1b4b 0%, #7c3aed 100%)',
          icon: 'fa-laptop-code'
        },
        {
          _id: 'non-technical',
          name: 'Non-Technical',
          type: 'root',
          nextType: 'category',
          description: 'Explore UX/UI design research, visual prototyping, project management, communications, business strategy, and soft skills.',
          gradient: 'linear-gradient(135deg, #311042 0%, #ec4899 100%)',
          icon: 'fa-compass-drafting'
        }
      ]);
    }
  }, [categoryFilter, levelStack, navigateHierarchy, setCategoryFilter, loadRoot]);

  const handleCrumbClick = (idx) => {
    if (idx === levelStack.length - 1) return;
    const target = levelStack[idx];
    if (target.level === 'root') {
      loadRoot();
    } else {
      // Navigate hierarchy back to this point
      navigateHierarchy(target.id, target.level, target.name);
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

  return (
    <section id="view-courses" className="section" style={{ display: 'block' }}>
      <div className="container">
        <h1 className="section-title">Courses Catalog</h1>
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: '30px', fontSize: '1.1rem', maxWidth: '600px', marginLeft: 'auto', marginRight: 'auto' }}>
          Navigate through our structured learning curriculum to discover courses, modules, videos, and assessments.
        </p>

        <div className="structure-explorer-card">
          {/* Breadcrumbs Path Tracker */}
          <div className="structure-controls" style={{ marginBottom: '24px' }}>
            <div className="hierarchy-crumbs" id="courses-crumbs" style={{ fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              {levelStack.map((crumb, idx) => {
                const isLast = idx === levelStack.length - 1;
                return (
                  <React.Fragment key={idx}>
                    <span 
                      className={`crumb-item ${isLast ? 'active' : ''}`} 
                      onClick={() => handleCrumbClick(idx)}
                      style={{ cursor: isLast ? 'default' : 'pointer' }}
                    >
                      {crumb.name}
                    </span>
                    {!isLast && (
                      <span className="crumb-separator">
                        <i className="fa-solid fa-chevron-right" style={{ fontSize: '10px' }}></i>
                      </span>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* AI Course Generator (Admin Only) */}
          {user?.role === 'admin' && (currentLevel.level === 'domain' || currentLevel.level === 'track') && !treeViewActive && (
            <div className="glass-card" style={{ 
              marginBottom: '24px', 
              padding: '20px', 
              border: '1px dashed var(--primary-purple)',
              background: 'rgba(124, 58, 237, 0.02)',
              textAlign: 'left'
            }}>
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--primary-purple)', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <i className="fa-solid fa-wand-magic-sparkles"></i> AI Course Curriculum Generator (Admin Tools)
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>
                Enter a course title (e.g. "Fullstack Web Development") to automatically generate a complete curriculum draft (including modules, submodules, and video lessons) using Gemini AI.
              </p>
              <form onSubmit={handleGenerateAICourse} style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <input 
                  type="text" 
                  className="input-control" 
                  placeholder="e.g. Advanced Machine Learning"
                  value={aiCourseName}
                  onChange={(e) => setAiCourseName(e.target.value)}
                  disabled={generatingCourse}
                  style={{ flexGrow: 1, minWidth: '200px', padding: '10px 14px' }}
                />
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  disabled={generatingCourse}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  {generatingCourse ? (
                    <>
                      <i className="fa-solid fa-circle-notch fa-spin"></i> Generating...
                    </>
                  ) : (
                    <>
                      <i className="fa-solid fa-bolt"></i> Generate Draft Course
                    </>
                  )}
                </button>
              </form>
            </div>
          )}

          {/* Loading spinner */}
          {loadingCurriculum ? (
            <div>
              {!treeViewActive ? (
                /* Skeleton Grid Layout */
                <div className="grid grid-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 280px))', justifyContent: 'center', gap: '20px' }}>
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="skeleton-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <div>
                        <div className="skeleton-base" style={{ height: '12px', width: '25%', borderRadius: '12px', marginBottom: '12px' }}></div>
                        <div className="skeleton-base skeleton-title" style={{ width: '80%', height: '22px' }}></div>
                        <div className="skeleton-base skeleton-text"></div>
                        <div className="skeleton-base skeleton-text-short"></div>
                      </div>
                      <div className="skeleton-base" style={{ width: '100%', height: '36px', borderRadius: 'var(--border-radius-sm)', marginTop: '16px' }}></div>
                    </div>
                  ))}
                </div>
              ) : (
                /* Skeleton Tree syllabus layout */
                <div className="course-player-container" style={{ textAlign: 'left' }}>
                  <div className="player-sidebar skeleton-sidebar">
                    <div className="skeleton-base skeleton-title" style={{ width: '70%', height: '22px' }}></div>
                    <div className="skeleton-base" style={{ height: '36px', borderRadius: '8px', width: '100%', marginBottom: '12px' }}></div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {[1, 2, 3, 4].map(i => (
                        <div key={i} className="skeleton-table-row" style={{ height: '40px', padding: 0, border: 'none', borderBottom: '1px solid var(--border-gray)' }}>
                          <div className="skeleton-base skeleton-table-cell" style={{ width: '70%', height: '14px' }}></div>
                          <div className="skeleton-base skeleton-circle" style={{ width: '18px', height: '18px' }}></div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="player-main" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div className="skeleton-base" style={{ width: '100%', height: '380px', borderRadius: 'var(--border-radius-md)' }}></div>
                    <div className="glass-card">
                      <div className="skeleton-base skeleton-title" style={{ width: '40%', height: '22px' }}></div>
                      <div className="skeleton-base skeleton-text"></div>
                      <div className="skeleton-base skeleton-text-short"></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Cards Grid for Step-by-Step Navigation */}
              {!treeViewActive && (
                <div id="courses-grid-wrapper" style={{ display: 'block' }}>
                  <div className="grid grid-4" id="courses-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 280px))', justifyContent: 'center' }}>
                    {gridItems.length === 0 ? (
                      <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                        <i className="fa-solid fa-folder-open fa-2x" style={{ marginBottom: '10px', display: 'block', opacity: 0.5 }}></i>
                        No items found in this section.
                      </div>
                    ) : (
                      gridItems.map(it => {
                        const hash = (it.name || '').split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
                        const gradients = [
                          'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                          'linear-gradient(135deg, #ec4899 0%, #d946ef 100%)',
                          'linear-gradient(135deg, #14b8a6 0%, #0d9488 100%)',
                          'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                          'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'
                        ];
                        const selectedGradient = it.gradient || gradients[hash % gradients.length];
                        
                        let icon = 'fa-folder';
                        if (it.type === 'category') icon = 'fa-tag';
                        else if (it.type === 'domain') icon = 'fa-layer-group';
                        else if (it.type === 'track') icon = 'fa-route';
                        else if (it.icon) icon = it.icon;

                        const formatNextTypePlural = (type) => {
                          if (!type) return '';
                          const t = type.toLowerCase();
                          if (t === 'category') return 'Categories';
                          return t.charAt(0).toUpperCase() + t.slice(1) + 's';
                        };

                        return (
                          <div 
                            key={it._id} 
                            className="card node-card click-navigate-btn" 
                            style={{ cursor: 'pointer', textAlign: 'left', display: 'flex', flexDirection: 'column', height: '100%' }}
                            onClick={() => navigateHierarchy(it._id, it.nextType, it.name)}
                          >
                            <div className="card-img" style={{ background: selectedGradient, height: '120px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '2.5rem' }}>
                              <i className={`fa-solid ${icon}`}></i>
                            </div>
                            <div className="card-content" style={{ padding: '20px', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                              <div className="hierarchy-card-type" style={{ textTransform: 'uppercase', fontSize: '10px', letterSpacing: '1px', color: 'var(--primary-purple)', fontWeight: 'bold' }}>
                                {it.type === 'root' ? 'Curriculum Group' : it.type}
                              </div>
                              <h3 className="hierarchy-card-title" style={{ fontSize: '1.1rem', margin: '6px 0', fontWeight: 'bold' }}>{it.name}</h3>
                              <p className="hierarchy-card-desc" style={{ fontSize: '12px', height: '36px', overflow: 'hidden', marginBottom: '12px' }}>
                                {it.description || 'No description provided.'}
                              </p>
                              <button className="btn btn-outline btn-sm" style={{ width: '100%', pointerEvents: 'none', marginTop: 'auto' }}>
                                Explore {formatNextTypePlural(it.nextType)}
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              {/* Syllabus Tree view */}
              {treeViewActive && (
                <div id="courses-tree-view-wrapper" style={{ display: 'block', marginTop: '20px' }}>
                  <div className="course-player-container" style={{ background: 'rgba(255, 255, 255, 0.4)', backdropFilter: 'blur(10px)', borderRadius: 'var(--border-radius-lg)', border: '1px solid var(--border-gray)', overflow: 'hidden', padding: 0, margin: 0, gap: 0 }}>
                    {/* Left tree sidebar */}
                    <div className="player-sidebar" style={{ border: 'none', borderRight: '1px solid var(--border-gray)', borderRadius: 0, boxShadow: 'none' }}>
                      <div className="player-sidebar-header" style={{ background: 'rgba(255,255,255,0.6)' }}>
                        <h3 id="catalog-tree-course-name" style={{ fontSize: '15px', marginBottom: '8px', fontWeight: 700, color: 'var(--text-dark)' }}>
                          {treeTrackName} Complete Course
                        </h3>
                        {isTreeEnrolled && (
                          <div className="progress-section" id="catalog-tree-progress-section" style={{ display: 'flex', marginBottom: '12px', alignItems: 'center', gap: '8px' }}>
                            <div className="progress-track">
                              <div id="catalog-tree-progressbar" className="progress-bar" style={{ width: `${treeProgress}%` }}></div>
                            </div>
                            <span className="progress-percentage" id="catalog-tree-progress-text">{treeProgress}%</span>
                          </div>
                        )}
                        <div id="catalog-tree-enroll-container">
                          <button 
                            className={`btn ${isTreeEnrolled ? 'btn-secondary' : 'btn-primary'} btn-sm`} 
                            style={{ width: '100%' }}
                            onClick={handleEnrollClick}
                          >
                            {isTreeEnrolled ? (
                              <><i className="fa-solid fa-play"></i> Resume Player ({treeProgress}%)</>
                            ) : (
                              <><i className="fa-solid fa-plus"></i> Enroll in Course</>
                            )}
                          </button>
                        </div>
                        {syllabusModules.length > 0 && (
                          <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '4px', textAlign: 'left' }}>
                            <label htmlFor="catalog-module-select" style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>
                              Select Module:
                            </label>
                            <select 
                              id="catalog-module-select"
                              className="input-control"
                              style={{ width: '100%', padding: '8px', fontSize: '13px', borderRadius: '8px', border: '1px solid var(--border-gray)', cursor: 'pointer' }}
                              value={selectedModuleId}
                              onChange={(e) => setSelectedModuleId(e.target.value)}
                            >
                              {syllabusModules.map(m => (
                                <option key={m._id} value={m._id}>{m.name}</option>
                              ))}
                            </select>
                          </div>
                        )}
                      </div>
                      <div className="player-sections" id="catalog-tree-syllabus-list">
                        {syllabusModules.length === 0 ? (
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', padding: '16px', textAlign: 'center' }}>
                            No syllabus modules loaded.
                          </div>
                        ) : (
                          syllabusModules.filter(m => m._id === selectedModuleId).map(m => {
                            const isCollapsed = !openModules[m._id];
                            
                            let displayName = m.name;
                            if (displayName.toLowerCase().endsWith(' module')) {
                              displayName = displayName.substring(0, displayName.length - 7);
                            }

                            const isModuleCompleted = 
                              (m.submodules.length > 0 || m.assignments.length > 0) &&
                              m.submodules.every(sm => sm.isCompleted) && 
                              m.assignments.every(a => a.isCompleted);

                            const handleModuleSelect = (mod) => {
                                setSelectedItem(mod);
                                setSelectedItemType('quiz');
                                setQuizState({}); // Reset quiz state
                            };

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
                                              className={`submodule-item ${selectedItem?._id === v._id ? 'active' : ''}`}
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
                                          className={`submodule-item ${selectedItem?._id === a._id ? 'active' : ''}`}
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

                                  {m.submodules.length === 0 && m.assignments.length === 0 && (
                                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', padding: '6px' }}>No items inside.</div>
                                  )}
                                </div>
                              </div>
                            );
                          })
                        )}

                        {/* Level 2 Course Final Assignments */}
                        {treeFinalAssignments.length > 0 && (
                          <div className="module-section" style={{ borderTop: '1px dashed var(--border-gray)', marginTop: '16px', paddingTop: '16px' }}>
                            <div className="module-header" style={{ background: 'rgba(217, 119, 6, 0.05)', borderColor: '#d97706' }}>
                              <span style={{ color: '#d97706', fontWeight: 'bold' }}>
                                <i className="fa-solid fa-graduation-cap" style={{ marginRight: '8px' }}></i>
                                Final Assignments
                              </span>
                            </div>
                            <div className="submodule-list" style={{ display: 'flex', flexDirection: 'column', padding: '8px' }}>
                              {treeFinalAssignments.map(fa => (
                                <div 
                                  key={fa._id} 
                                  className={`submodule-item ${selectedItem?._id === fa._id ? 'active' : ''}`}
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
                    
                    {/* Right preview panel */}
                    <div className="player-main" style={{ padding: '24px', flexGrow: 1 }}>
                      <div className="video-container" id="catalog-tree-content-viewer" style={{ boxShadow: 'none', border: '1px solid var(--border-gray)', backgroundColor: 'white' }}>
                        {!selectedItem ? (
                          <div className="video-placeholder">
                            <div className="video-placeholder-icon"><i className="fa-solid fa-book-open-reader"></i></div>
                            <h3>Select a syllabus topic from the tree</h3>
                            <p>Click modules and items to view details, watch lectures, and complete assignments.</p>
                          </div>
                        ) : !isTreeEnrolled ? (
                          <div className="video-placeholder" style={{ background: 'rgba(31, 41, 55, 0.05)', padding: '40px', textAlign: 'center', border: '1px dashed var(--border-gray)', borderRadius: 'var(--border-radius-md)' }}>
                            <div className="video-placeholder-icon" style={{ color: selectedItemType === 'video' ? 'var(--primary-purple)' : '#d97706' }}>
                              <i className="fa-solid fa-lock"></i>
                            </div>
                            <h3>🔒 Lesson Content Locked</h3>
                            <p style={{ marginBottom: '16px' }}>Enroll in the course to unlock learning material, video lectures, and assignments.</p>
                            <button className="btn btn-primary" onClick={handleEnrollClick}>Enroll Now</button>
                          </div>
                        ) : selectedItemType === 'video' ? (
                          getYoutubeEmbedUrl(selectedItem.videoUrl) ? (
                            <iframe 
                              className="video-player-frame" 
                              src={getYoutubeEmbedUrl(selectedItem.videoUrl)} 
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                              allowFullScreen 
                              title={selectedItem.title}
                              style={{ width: '100%', height: '380px', border: 'none', borderRadius: 'var(--border-radius-md)' }}
                            ></iframe>
                          ) : (
                            <video 
                              className="video-player-frame" 
                              src={selectedItem.videoUrl} 
                              controls 
                              style={{ width: '100%', height: '380px', borderRadius: 'var(--border-radius-md)' }}
                            ></video>
                          )
                        ) : (
                          // Assignment submission panel
                          <div className="video-placeholder" style={{ background: 'rgba(217,119,6,0.02)', border: '1px dashed #d97706', padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <div className="video-placeholder-icon" style={{ color: '#d97706' }}><i className="fa-solid fa-scroll"></i></div>
                            {selectedItem.questions && selectedItem.questions.length > 0 ? (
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
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px', borderBottom: '1px solid var(--border-gray)', paddingBottom: '16px' }}>
                                  <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(217,119,6,0.1)', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem' }}>
                                    <i className="fa-solid fa-square-poll-vertical"></i>
                                  </div>
                                  <div>
                                    <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: 0 }}>{selectedItem.title}</h3>
                                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>Interactive Quiz & Assessment</p>
                                  </div>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', marginBottom: '24px' }}>
                                  {selectedItem.questions.map((q, qIdx) => {
                                    const selectedOpt = selectedAnswersAssignments[qIdx];
                                    const isGraded = quizCheckedAssignments || selectedCompleted;
                                    return (
                                      <div key={qIdx} className="quiz-question-block" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                        <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-dark)', margin: 0 }}>{qIdx + 1}. {q.question}</h4>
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
                                              transition: 'all 0.2s ease',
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
                                              <div key={optIdx}
                                                onClick={() => {
                                                  if (isGraded) return;
                                                  setSelectedAnswersAssignments(prev => ({ ...prev, [qIdx]: opt }));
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
                                <div style={{ marginTop: '28px', borderTop: '1px solid var(--border-gray)', paddingTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                                  <div>
                                    {selectedCompleted ? (
                                      <span style={{ fontSize: '13px', fontWeight: 700, color: '#10b981', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <i className="fa-solid fa-circle-check"></i> Assessment Completed!
                                      </span>
                                    ) : (
                                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Answer all questions to submit.</span>
                                    )}
                                  </div>
                                  {!selectedCompleted && (
                                    <button className="btn btn-primary" onClick={() => {
                                      setQuizCheckedAssignments(true);
                                      setSelectedCompleted(true);
                                    }}>Submit Assessment</button>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <>
                                <textarea 
                                  className="input-control" 
                                  placeholder="Paste your answer or submission details here..." 
                                  value={assignmentText}
                                  onChange={(e) => setAssignmentText(e.target.value)}
                                  style={{ width: '80%', maxWidth: '500px', height: '100px', padding: '10px', marginBottom: '12px', fontFamily: 'inherit' }}
                                ></textarea>
                                <button className="btn btn-primary" onClick={submitAssignment}>Submit Assignment</button>
                              </>
                            )}
                          </div>
                        )}
                      </div>

                      {selectedItem && (
                        <div className="glass-card" id="catalog-tree-content-card" style={{ marginTop: '20px', boxShadow: 'none', border: '1px solid var(--border-gray)', display: 'block' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
                            <div>
                              <h2 id="catalog-tree-content-title" style={{ fontSize: '1.25rem', color: 'var(--text-dark)' }}>
                                {selectedItem.title}
                              </h2>
                              <span id="catalog-tree-content-subtitle" style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                                {selectedItemType === 'video' ? (
                                  <><i className="fa-solid fa-video" style={{ color: 'var(--primary-purple)' }}></i> Video: <strong>{selectedItem.title}</strong> ({selectedItem.duration || 'N/A'})</>
                                ) : (
                                  <><i className="fa-solid fa-file-signature" style={{ color: '#d97706' }}></i> Assignment: <strong>{selectedItem.title}</strong></>
                                )}
                              </span>
                            </div>
                            <div id="catalog-tree-completion-toggle-container">
                              {isTreeEnrolled ? (
                                selectedItemType === 'video' ? (
                                  <button 
                                    className={`btn ${selectedCompleted ? 'btn-secondary' : 'btn-primary'} btn-sm`}
                                    onClick={toggleVideoCompletion}
                                  >
                                    {selectedCompleted ? <><i className="fa-solid fa-xmark"></i> Mark Incomplete</> : <><i className="fa-solid fa-check"></i> Mark Completed</>}
                                  </button>
                                ) : (
                                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                                    {selectedCompleted ? (
                                      <span style={{ color: '#10b981', fontWeight: 'bold' }}><i className="fa-solid fa-check-double"></i> Submitted</span>
                                    ) : 'Pending Submit'}
                                  </span>
                                )
                              ) : (
                                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                                  <i className="fa-solid fa-lock"></i> Enroll to mark completed
                                </span>
                              )}
                            </div>
                          </div>
                          <div id="catalog-tree-content-desc" style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: 1.6 }}>
                            {selectedItemType === 'video' 
                              ? 'Watch the video lesson. Toggle completion on this module topic once you have understood the concepts.'
                              : (selectedItem.description || 'Complete the assignment questions and submit them to your instructor.')
                            }
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
