/* ==========================================================================
   GRAPHICA LAB — SERVER RBAC API CLIENT (js/api.js)
   Communicates with the persistent server-side database & authorization API
   at /api/* using Bearer session tokens.
   ========================================================================== */

window.GrafikaApi = (function () {
  'use strict';

  const TOKEN_KEY = 'grafika_api_token_v4';
  let memoryToken = '';

  function getToken() {
    try {
      return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || memoryToken || '';
    } catch (e) {
      return memoryToken || '';
    }
  }

  function setToken(token, remember) {
    memoryToken = token || '';
    try {
      if (!token) {
        localStorage.removeItem(TOKEN_KEY);
        sessionStorage.removeItem(TOKEN_KEY);
        return;
      }
      if (remember === false) {
        localStorage.removeItem(TOKEN_KEY);
        sessionStorage.setItem(TOKEN_KEY, token);
      } else {
        sessionStorage.removeItem(TOKEN_KEY);
        localStorage.setItem(TOKEN_KEY, token);
      }
    } catch (e) {}
  }

  async function request(method, path, body) {
    const headers = { 'Accept': 'application/json' };
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const opts = { method, headers, credentials: 'same-origin' };
    if (body !== undefined && body !== null) {
      headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(body);
    }
    try {
      const resp = await fetch(path, opts);
      let data = null;
      try {
        data = await resp.json();
      } catch (e) {
        data = { ok: false, error: `HTTP ${resp.status}` };
      }
      return { status: resp.status, ok: Boolean(resp.ok && data && data.ok), data };
    } catch (err) {
      return { status: 0, ok: false, networkError: true, data: { ok: false, error: 'Сервер недоступен.' } };
    }
  }

  return {
    getToken,
    setToken,
    request,
    registerTeacher: (payload) => request('POST', '/api/auth/register-teacher', payload),
    registerStudent: (payload) => request('POST', '/api/auth/register-student', payload),
    sendPhoneCode: (phone, purpose) => request('POST', '/api/auth/phone/send-code', { phone, purpose: purpose || 'register' }),
    verifyPhoneCode: (phone, code, verificationId) => request('POST', '/api/auth/phone/verify-code', { phone, code, verificationId: verificationId || '' }),
    validateGroupCode: (code) => request('POST', '/api/groups/validate-code', { code }),
    login: (fullName, password, phone, remember) => request('POST', '/api/auth/login', { fullName, password, phone: phone || '', remember: remember !== false }),
    resetPassword: (phone, password, password2) => request('POST', '/api/auth/reset-password', { phone, password, password2 }),
    logout: () => request('POST', '/api/auth/logout'),
    fetchMe: () => request('GET', '/api/auth/me'),
    joinGroup: (code) => request('POST', '/api/student/join-group', { code }),
    syncStudentProgress: (user) => request('PUT', '/api/student/progress', user),
    submitStudentWork: (payload) => request('POST', '/api/student/submissions', payload),
    completePracticeTask: (payload) => request('POST', '/api/student/practice/complete', payload),
    claimDailyQuestReward: (payload) => request('POST', '/api/student/daily-quest/claim', payload),
    getCustomDailyQuest: () => request('GET', '/api/daily-quest/custom'),
    saveTeacherDailyQuest: (payload) => request('POST', '/api/teacher/daily-quest', payload),
    getTeacherGroups: () => request('GET', '/api/teacher/groups'),
    createTeacherGroup: (name, course, maxMembers) => request('POST', '/api/teacher/groups', { name, course, maxMembers }),
    rotateTeacherGroupCode: (groupId) => request('POST', `/api/teacher/groups/${encodeURIComponent(groupId)}/rotate-code`),
    toggleTeacherGroupCode: (groupId) => request('POST', `/api/teacher/groups/${encodeURIComponent(groupId)}/toggle-code`),
    archiveTeacherGroup: (groupId) => request('POST', `/api/teacher/groups/${encodeURIComponent(groupId)}/archive`),
    deleteTeacherGroup: (groupId) => request('DELETE', `/api/teacher/groups/${encodeURIComponent(groupId)}`),
    removeTeacherGroupMember: (groupId, studentId) => request('DELETE', `/api/teacher/groups/${encodeURIComponent(groupId)}/members/${encodeURIComponent(studentId)}`),
    getTeacherStudents: (params) => {
      const qs = new URLSearchParams();
      if (params && params.group_id && params.group_id !== 'all') qs.set('group_id', params.group_id);
      if (params && params.search) qs.set('search', params.search);
      if (params && params.sort) qs.set('sort', params.sort);
      const q = qs.toString();
      return request('GET', '/api/teacher/students' + (q ? '?' + q : ''));
    },
    getTeacherStudentById: (studentId) => request('GET', `/api/teacher/students/${encodeURIComponent(studentId)}`),
    getTeacherStudentGrades: (studentId) => request('GET', `/api/teacher/students/${encodeURIComponent(studentId)}/grades`),
    addTeacherComment: (studentId, text) => request('POST', `/api/teacher/students/${encodeURIComponent(studentId)}/comment`, { text }),
    getTeacherSubmissions: () => request('GET', '/api/teacher/submissions'),
    gradeTeacherSubmission: (subId, payload) => request('POST', `/api/teacher/submissions/${encodeURIComponent(subId)}/grade`, payload),
    getTeacherJournal: (groupId) => request('GET', '/api/teacher/journal' + (groupId && groupId !== 'all' ? `?group_id=${encodeURIComponent(groupId)}` : '')),
    saveTeacherJournalCell: (payload) => request('PUT', '/api/teacher/journal/cell', payload),
    updateTeacherProfile: (payload) => request('PUT', '/api/teacher/profile', payload),
    getTeacherAssignments: () => request('GET', '/api/teacher/assignments'),
    createTeacherAssignment: (payload) => request('POST', '/api/teacher/assignments', payload)
  };
})();
