import React, { useState, useEffect } from 'react';
import API from '../api';

function getValId(field) {
  if (!field) return null;
  return typeof field === 'object' ? field._id : field;
}

export default function DashboardView({ 
  onNavigate, 
  setSelectedCourse, 
  setSelectedEnrollment, 
  showNotification, 
  setLoading 
}) {
  const [metrics, setMetrics] = useState({ enrolled: 0, completed: 0, events: 0 });
  const [enrolledTracks, setEnrolledTracks] = useState([]);
  const [events, setEvents] = useState([]);
  const [allPublicEvents, setAllPublicEvents] = useState([]);
  const [registerableEvents, setRegisterableEvents] = useState([]);
  const [latestCert, setLatestCert] = useState(null);
  const [loadingDashboard, setLoadingDashboard] = useState(true);

  async function loadDashboardData() {
    try {
      const isLocal = localStorage.getItem('lms_api_env') === 'local';
      const [enrollments, evs, allTracks, allDomains, allCourses] = await Promise.all([
        API.getMyEnrollments(),
        API.userGetMyEvents(),
        isLocal ? API.getTracks().catch(() => []) : Promise.resolve([]),
        !isLocal ? API.getDomains().catch(() => []) : Promise.resolve([]),
        API.getCourses().catch(() => [])
      ]);

      // De-duplicate active enrollments by course ID to filter out duplicates case-insensitively
      const activeRaw = enrollments.filter(e => e.status && e.status.toLowerCase() !== 'cancelled');
      const uniqueActiveRaw = [];
      const seenCourseIds = new Set();
      
      // Sort by progress descending so we keep the most complete enrollment record
      const sortedEnrollments = [...activeRaw].sort((a, b) => {
        const progA = a.progressPercentage !== undefined ? a.progressPercentage : (a.progress || 0);
        const progB = b.progressPercentage !== undefined ? b.progressPercentage : (b.progress || 0);
        return progB - progA;
      });

      sortedEnrollments.forEach(en => {
        const cid = getValId(en.courseId);
        if (cid && !seenCourseIds.has(cid)) {
          seenCourseIds.add(cid);
          uniqueActiveRaw.push(en);
        }
      });

      const formattedEnrollments = [];

      uniqueActiveRaw.forEach(en => {
        const cid = getValId(en.courseId);
        let course = allCourses.find(c => c._id === cid);
        
        // Fallback: Use populated courseId object if course is not found in catalog query
        if (!course && en.courseId && typeof en.courseId === 'object') {
          course = en.courseId;
        }
        
        if (!course) return;

        const rawProgress = en.progressPercentage !== undefined ? en.progressPercentage : (en.progress || 0);
        const progressVal = Math.min(100, Math.max(0, Math.round(rawProgress)));

        formattedEnrollments.push({
          _id: en._id,
          courseId: course._id,
          courseName: course.name,
          instructor: course.instructor || 'Staff',
          progress: progressVal,
          isComplete: progressVal >= 100,
          course: course,
          enrollment: en
        });
      });

      setEnrolledTracks(formattedEnrollments);
      setEvents(evs);

      // Update metrics using formatted and active enrollments
      const completedCount = formattedEnrollments.filter(e => e.isComplete).length;

      setMetrics({
        enrolled: formattedEnrollments.length,
        completed: completedCount,
        events: evs.length
      });

      // Load latest certificate
      try {
        const certs = await API.getMyCertificates();
        const completedCourseIds = formattedEnrollments
          .filter(en => en.progress >= 100)
          .map(en => en.courseId);

        const filteredCerts = certs.filter(cert => {
          const cid = getValId(cert.courseId);
          return completedCourseIds.includes(cid);
        });

        if (filteredCerts.length > 0) {
          setLatestCert(filteredCerts[filteredCerts.length - 1]);
        } else {
          setLatestCert(null);
        }
      } catch (e) {
        console.error('Certificates loading failed:', e);
      }

    } catch (err) {
      showNotification('Error loading dashboard: ' + err.message, 'danger');
    } finally {
      setLoadingDashboard(false);
    }
  }

  useEffect(() => {
    loadDashboardData();
  }, [showNotification]);

  const handleCancelEnrollment = async (enrollmentId) => {
    if (!window.confirm("Are you sure you want to cancel this course enrollment? Your progress will be lost.")) {
      return;
    }
    setLoading(true);
    try {
      await API.cancelEnrollment(enrollmentId);
      showNotification('Enrollment cancelled successfully.', 'success');
      await loadDashboardData();
    } catch (err) {
      showNotification('Failed to cancel enrollment: ' + err.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  const handleCleanUpUnstarted = async () => {
    const unstarted = enrolledTracks.filter(en => en.progress === 0);
    if (unstarted.length === 0) {
      showNotification('No unstarted (0% progress) courses to clean up!', 'info');
      return;
    }
    if (!window.confirm(`Are you sure you want to cancel all ${unstarted.length} unstarted courses with 0% progress?`)) {
      return;
    }
    setLoading(true);
    try {
      await Promise.all(unstarted.map(en => API.cancelEnrollment(en._id).catch(() => {})));
      showNotification('Cleaned up unstarted courses successfully.', 'success');
      await loadDashboardData();
    } catch (err) {
      showNotification('Cleanup encountered errors: ' + err.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  const handlePlayCourse = (enItem) => {
    setSelectedCourse(enItem.course);
    setSelectedEnrollment(enItem.enrollment);
    onNavigate('course-player');
  };

  if (loadingDashboard) {
    return (
      <div>
        {/* Skeleton Metrics Widgets */}
        <div className="metrics-grid">
          {[1, 2, 3].map(i => (
            <div key={i} className="skeleton-metrics-card">
              <div className="skeleton-base skeleton-circle"></div>
              <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div className="skeleton-base skeleton-text" style={{ width: '45%', height: '20px' }}></div>
                <div className="skeleton-base skeleton-text" style={{ width: '65%' }}></div>
              </div>
            </div>
          ))}
        </div>

        {/* Skeleton Main Grid */}
        <div className="dashboard-grid">
          <div className="glass-card">
            <div className="skeleton-base skeleton-title"></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '20px' }}>
              {[1, 2, 3].map(i => (
                <div key={i} className="skeleton-table-row" style={{ border: 'none', borderBottom: '1px solid var(--border-gray)' }}>
                  <div className="skeleton-base skeleton-table-cell" style={{ width: '40%' }}></div>
                  <div className="skeleton-base skeleton-table-cell" style={{ width: '20%' }}></div>
                  <div className="skeleton-base skeleton-table-cell" style={{ width: '20%' }}></div>
                  <div className="skeleton-base skeleton-button" style={{ width: '80px' }}></div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div>
              <div className="skeleton-base skeleton-title" style={{ width: '60%' }}></div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
                {[1, 2].map(i => (
                  <div key={i} style={{ padding: '12px', border: '1px solid var(--border-gray)', borderRadius: 'var(--border-radius-sm)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div className="skeleton-base skeleton-text" style={{ width: '80%' }}></div>
                    <div className="skeleton-base skeleton-text-short" style={{ width: '50%' }}></div>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ borderTop: '1px solid var(--border-gray)', paddingTop: '20px' }}>
              <div className="skeleton-base skeleton-title" style={{ width: '65%' }}></div>
              <div className="skeleton-base skeleton-text" style={{ height: '36px', borderRadius: '8px', marginTop: '16px' }}></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Metrics Widgets */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-icon"><i className="fa-solid fa-graduation-cap"></i></div>
          <div className="metric-info">
            <span className="metric-value">{metrics.enrolled}</span>
            <span className="metric-label">Enrolled Courses</span>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon" style={{ color: '#10b981', backgroundColor: '#ecfdf5' }}>
            <i className="fa-solid fa-circle-check"></i>
          </div>
          <div className="metric-info">
            <span className="metric-value">{metrics.completed}</span>
            <span className="metric-label">Completed Courses</span>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon" style={{ color: '#f59e0b', backgroundColor: '#fffbeb' }}>
            <i className="fa-solid fa-calendar-days"></i>
          </div>
          <div className="metric-info">
            <span className="metric-value">{metrics.events}</span>
            <span className="metric-label">Registered Events</span>
          </div>
        </div>
      </div>

      {/* Main Dashboard Tables */}
      <div className="dashboard-grid">
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
            <h3 style={{ margin: 0, fontSize: '1.25rem', display: 'flex', alignItems: 'center' }}>
              <i className="fa-solid fa-play" style={{ color: 'var(--primary-purple)', marginRight: '8px' }}></i> 
              My Enrolled Courses
            </h3>
            {enrolledTracks.some(en => en.progress === 0) && (
              <button 
                className="btn btn-outline btn-sm" 
                onClick={handleCleanUpUnstarted}
                style={{ 
                  borderColor: '#ef4444', 
                  color: '#ef4444', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '6px',
                  backgroundColor: 'rgba(239, 68, 68, 0.05)',
                  fontWeight: 600
                }}
              >
                <i className="fa-solid fa-trash-can"></i> Clean Up Unstarted Courses
              </button>
            )}
          </div>
          
          {loadingDashboard ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <i className="fa-solid fa-circle-notch fa-spin fa-2x" style={{ color: 'var(--primary-purple)' }}></i>
            </div>
          ) : enrolledTracks.length === 0 ? (
            <div id="user-enrollment-list">
              <p style={{ padding: '20px', textAlign: 'center', color: 'var(--text-dimmed)' }}>
                You haven't enrolled in any courses yet.{' '}
                <a href="#" onClick={(e) => { e.preventDefault(); onNavigate('courses'); }} style={{ color: 'var(--primary-purple)', fontWeight: 'bold' }}>
                  Browse library
                </a>
              </p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="lms-table">
                <thead>
                  <tr>
                    <th>Course Name</th>
                    <th>Instructor</th>
                    <th>Progress</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {enrolledTracks.map(en => (
                    <tr key={en._id}>
                      <td style={{ fontWeight: 600 }}>{en.courseName}</td>
                      <td>{en.instructor}</td>
                      <td>
                        <div className="progress-section" style={{ margin: 0, width: '100%', maxWidth: '140px', minWidth: '80px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div className="progress-track" style={{ flexGrow: 1 }}>
                            <div className="progress-bar" style={{ width: `${en.progress}%` }}></div>
                          </div>
                          <span className="progress-percentage">{en.progress}%</span>
                        </div>
                      </td>
                      <td>
                        <span className={`badge badge-${en.isComplete ? 'success' : 'primary'}`} style={{ color: 'white', backgroundColor: en.isComplete ? '#10b981' : '#7c3aed', padding: '3px 8px', borderRadius: '4px', fontSize: '11px' }}>
                          {en.isComplete ? 'Completed' : 'Learning'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button className="btn btn-secondary btn-sm" onClick={() => handlePlayCourse(en)}>
                            <i className="fa-solid fa-play"></i> {en.isComplete ? 'Review' : 'Resume'}
                          </button>
                          <button 
                            className="btn btn-outline btn-sm" 
                            onClick={() => handleCancelEnrollment(en._id)}
                            style={{ borderColor: '#ef4444', color: '#ef4444', padding: '4px 8px', display: 'flex', alignItems: 'center', gap: '4px' }}
                            title="Cancel Enrollment"
                          >
                            <i className="fa-solid fa-ban"></i> Cancel
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div>
            <h3 style={{ marginBottom: '16px', fontSize: '1.2rem', display: 'flex', alignItems: 'center' }}>
              <i className="fa-solid fa-bullhorn" style={{ color: 'var(--primary-purple)', marginRight: '8px' }}></i> 
              Upcoming Events
            </h3>
            <div id="user-dash-events-list" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {loadingDashboard ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {[1, 2].map(i => (
                    <div key={i} style={{ border: '1px solid var(--border-gray)', padding: '10px 14px', borderRadius: 'var(--border-radius-sm)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div className="skeleton-base skeleton-text" style={{ width: '80%', height: '12px' }}></div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <div className="skeleton-base skeleton-text" style={{ width: '40px', height: '10px' }}></div>
                        <div className="skeleton-base skeleton-text" style={{ width: '60px', height: '10px' }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : events.length === 0 ? (
                <p style={{ color: 'var(--text-dimmed)', fontSize: '13px' }}>No upcoming registered events.</p>
              ) : (
                events.filter(ev => ev.name || ev.title).slice(0, 3).map(ev => (
                  <div key={ev._id} style={{ background: 'rgba(124,58,237,0.03)', padding: '10px 14px', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--border-gray)' }}>
                    <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text-dark)' }}>{ev.name || ev.title}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
                      <span><i className="fa-solid fa-clock"></i> {ev.date ? ev.date.split('T')[0] : ''}</span>
                      <span><i className="fa-solid fa-location-dot"></i> {ev.location}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
          
          <div style={{ borderTop: '1px solid var(--border-gray)', paddingTop: '20px' }}>
            <h3 style={{ marginBottom: '16px', fontSize: '1.2rem', display: 'flex', alignItems: 'center' }}>
              <i className="fa-solid fa-award" style={{ color: 'var(--primary-purple)', marginRight: '8px' }}></i> 
              Latest Certificate
            </h3>
            <div id="user-dash-cert-display">
              {latestCert ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--primary-purple)' }}>
                    <i className="fa-solid fa-certificate"></i> {latestCert.courseId?.name || 'Course Certificate'}
                  </div>
                  <button className="btn btn-primary btn-sm" onClick={() => onNavigate('certificates')} style={{ width: '100%' }}>
                    View All Certificates
                  </button>
                </div>
              ) : (
                <p style={{ color: 'var(--text-dimmed)', fontSize: '13px' }}>Finish courses at 100% to generate certificates.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
