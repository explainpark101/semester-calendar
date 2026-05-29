import React, { useState, useEffect, useMemo } from 'react';
import { 
  Calendar as CalendarIcon, 
  Settings, 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  Plus, 
  Trash2, 
  BookOpen, 
  Award, 
  CheckCircle2, 
  AlertCircle,
  RotateCcw,
  Sliders,
  CalendarDays
} from 'lucide-react';

// Default Academic Milestones for Spring Semester 2026
const DEFAULT_MILESTONES = [
  { id: '1', date: '2026-03-02', label: '1학기 개강 🌸', type: 'start' },
  { id: '2', date: '2026-03-06', label: '수강신청 정정 마감', type: 'general' },
  { id: '3', date: '2026-04-20', label: '중간고사 시작 📝', type: 'exam' },
  { id: '4', date: '2026-04-24', label: '중간고사 종료', type: 'exam' },
  { id: '5', date: '2026-05-05', label: '어린이날 휴무 🎈', type: 'holiday' },
  { id: '6', date: '2026-05-25', label: '부처님오신날 대체공휴일 🏮', type: 'holiday' },
  { id: '7', date: '2026-06-15', label: '기말고사 시작 📝', type: 'exam' },
  { id: '8', date: '2026-06-19', label: '기말고사 종료 및 종강 🎉', type: 'end' }
];

// Helper to format Date object to YYYY-MM-DD
const formatDateString = (date) => {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

// Helper to get Monday of the week containing the given date
const getMondayOfDate = (date) => {
  const result = new Date(date);
  const day = result.getDay();
  const diff = result.getDate() - day + (day === 0 ? -6 : 1); // Adjust if Sunday
  return new Date(result.setDate(diff));
};

export default function App() {
  // --- State Configuration ---
  const [semesterStart, setSemesterStart] = useState('2026-03-02'); // 2026 Spring Semester start date (Monday)
  const [totalWeeks, setTotalWeeks] = useState(16); // Standard 16-week semester
  const [currentSimDate, setCurrentSimDate] = useState('2026-05-29'); // Base date (May 29, 2026)
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'calendar' | 'settings'
  const [milestones, setMilestones] = useState(DEFAULT_MILESTONES);
  
  // States for adding new milestone
  const [newMilestoneLabel, setNewMilestoneLabel] = useState('');
  const [newMilestoneDate, setNewMilestoneDate] = useState('2026-05-29');
  const [newMilestoneType, setNewMilestoneType] = useState('general');

  // Calendar navigation state
  const [navDate, setNavDate] = useState(new Date(2026, 4, 1)); // Starts showing May 2026

  // Keep navDate synchronized with currentSimDate initially or when changed
  useEffect(() => {
    const sim = new Date(currentSimDate);
    setNavDate(new Date(sim.getFullYear(), sim.getMonth(), 1));
  }, [currentSimDate]);

  // --- Core Academic Calculations ---
  const academicStats = useMemo(() => {
    const today = new Date(currentSimDate);
    const start = new Date(semesterStart);
    
    // Find the Monday of the semester start week to align week calculations cleanly
    const startMonday = getMondayOfDate(start);
    const startMondayMs = startMonday.setHours(0,0,0,0);
    const todayMs = new Date(today).setHours(0,0,0,0);
    
    // Difference in milliseconds
    const diffMs = todayMs - startMondayMs;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    // Calculate current week index (1-based)
    // Floor division of days elapsed by 7, then add 1
    const currentWeek = Math.floor(diffDays / 7) + 1;
    
    // Calculate semester progress parameters
    const totalDays = totalWeeks * 7;
    const elapsedDaysFromStart = Math.floor((todayMs - start.setHours(0,0,0,0)) / (1000 * 60 * 60 * 24));
    
    let statusText = '';
    let statusTheme = 'indigo';
    let progressPercent = 0;
    
    if (elapsedDaysFromStart < 0) {
      statusText = '개강 대기 중 🏫';
      statusTheme = 'slate';
      progressPercent = 0;
    } else if (currentWeek > totalWeeks) {
      statusText = '학기 종료 / 방학 ☀️';
      statusTheme = 'emerald';
      progressPercent = 100;
    } else {
      statusText = `${currentWeek}주차 진행 중 🔥`;
      statusTheme = 'indigo';
      progressPercent = Math.min(100, Math.max(0, Math.round((elapsedDaysFromStart / totalDays) * 100)));
    }

    return {
      currentWeek,
      diffDays: elapsedDaysFromStart,
      totalDays,
      progressPercent,
      statusText,
      statusTheme,
      isBefore: elapsedDaysFromStart < 0,
      isAfter: currentWeek > totalWeeks,
      isOngoing: elapsedDaysFromStart >= 0 && currentWeek <= totalWeeks
    };
  }, [semesterStart, totalWeeks, currentSimDate]);

  // Dynamic status encouragement generator
  const encouragementMessage = useMemo(() => {
    const week = academicStats.currentWeek;
    if (academicStats.isBefore) return '다가오는 새 학기를 설레는 마음으로 준비해 보세요!';
    if (academicStats.isAfter) return '이번 학기도 정말 수고 많으셨습니다. 달콤한 방학을 즐기세요!';
    
    if (week <= 2) return '새로운 교수님, 새로운 동기들과 함께 활기차게 시작하는 1주차입니다!';
    if (week <= 4) return '학기 초반 페이스 조절이 중요합니다. 과제와 강의 노트를 꼼꼼히 챙겨두세요.';
    if (week >= 7 && week <= 8) return '대망의 중간고사 기간입니다! 밤샘 공부도 좋지만 건강이 최우선입니다. 화이팅!';
    if (week === 9) return '중간고사가 끝났습니다! 잠시 숨을 고르고 학기 후반부를 준비해 봅시다.';
    if (week >= 12 && week <= 13) return '팀 프로젝트와 과제 제출이 폭풍처럼 몰아치는 시기입니다. 차분히 하나씩 해결해 가요!';
    if (week >= 15 && week <= 16) return '기말고사와 대망의 종강 주간입니다! 마지막 스퍼트를 올려 완벽하게 마무리해 볼까요?';
    return '꾸준히 하루하루 성실하게 나아가는 당신의 대학 생활을 응원합니다.';
  }, [academicStats]);

  // --- Calendar Generator Helper ---
  const calendarWeeksGrid = useMemo(() => {
    const year = navDate.getFullYear();
    const month = navDate.getMonth();
    
    // First day of the showing month
    const firstDayOfMonth = new Date(year, month, 1);
    // Find the starting Monday for the calendar grid layout (could be from previous month)
    const startDayOfWeek = firstDayOfMonth.getDay(); // 0 is Sunday, 1 is Monday...
    const daysToSubtract = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1; // Align grid to start on Monday
    
    const gridStartDate = new Date(firstDayOfMonth);
    gridStartDate.setDate(gridStartDate.getDate() - daysToSubtract);
    
    const grid = [];
    let currentGridDate = new Date(gridStartDate);
    
    // Generate 6 rows (weeks) to ensure we always cover the full month view
    for (let i = 0; i < 6; i++) {
      const weekDays = [];
      
      // Calculate which academic week this grid row belongs to
      const rowMonday = new Date(currentGridDate);
      const start = new Date(semesterStart);
      const startMonday = getMondayOfDate(start);
      const rowDiffMs = rowMonday.setHours(0,0,0,0) - startMonday.setHours(0,0,0,0);
      const rowDiffDays = Math.floor(rowDiffMs / (1000 * 60 * 60 * 24));
      const rowAcademicWeek = Math.floor(rowDiffDays / 7) + 1;
      
      for (let j = 0; j < 7; j++) {
        weekDays.push({
          date: new Date(currentGridDate),
          isCurrentMonth: currentGridDate.getMonth() === month,
          formattedStr: formatDateString(currentGridDate)
        });
        currentGridDate.setDate(currentGridDate.getDate() + 1);
      }
      
      grid.push({
        academicWeek: rowAcademicWeek,
        days: weekDays
      });
    }
    
    return grid;
  }, [navDate, semesterStart]);

  // --- Timeline & D-Day calculations ---
  const activeMilestones = useMemo(() => {
    const today = new Date(currentSimDate).setHours(0,0,0,0);
    
    return milestones
      .map(m => {
        const mDate = new Date(m.date).setHours(0,0,0,0);
        const diffTime = mDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        return {
          ...m,
          dDay: diffDays
        };
      })
      .sort((a, b) => new Date(a.date) - new Date(b.date));
  }, [milestones, currentSimDate]);

  // Add customized milestone handler
  const handleAddMilestone = (e) => {
    e.preventDefault();
    if (!newMilestoneLabel.trim()) return;
    
    const newM = {
      id: Date.now().toString(),
      date: newMilestoneDate,
      label: newMilestoneLabel.trim(),
      type: newMilestoneType
    };
    
    setMilestones(prev => [...prev, newM]);
    setNewMilestoneLabel('');
  };

  // Remove milestone handler
  const handleRemoveMilestone = (id) => {
    setMilestones(prev => prev.filter(m => m.id !== id));
  };

  // Preset quick triggers for quick testing
  const setToTodayReal = () => {
    // Standard real date today is 2026-05-29 (from requirements context)
    setCurrentSimDate('2026-05-29');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans antialiased">
      
      {/* Top Professional Header Banner */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Logo Title Section */}
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600 rounded-xl text-white shadow-md shadow-indigo-100 shrink-0">
              <CalendarIcon className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">캠퍼스 학기 주차 계산기</h1>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                2026학년도 1학기 • 대학생 학사일정 플래너
              </p>
            </div>
          </div>

          {/* Simulation Status Info Banner */}
          <div className="flex items-center gap-3 bg-indigo-50 border border-indigo-100/80 px-4 py-2 rounded-2xl">
            <div className="flex items-center gap-1.5 text-xs text-indigo-700 font-semibold">
              <Clock className="w-4 h-4 text-indigo-500" />
              기준 시뮬레이션 일자:
            </div>
            <span className="text-sm font-extrabold text-indigo-900 bg-white px-2.5 py-0.5 rounded-lg border border-indigo-200">
              {currentSimDate}
            </span>
            <button 
              onClick={setToTodayReal}
              className="text-xs bg-indigo-600 text-white font-medium px-2.5 py-1 rounded-lg hover:bg-indigo-700 transition duration-150 shadow-sm"
              title="원래의 오늘 날짜(2026년 5월 29일)로 복귀합니다."
            >
              오늘로
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl mx-auto p-4 sm:p-6 flex-1 w-full flex flex-col gap-6">
        
        {/* Navigation Tabs */}
        <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm self-start">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-150 flex items-center gap-2 ${
              activeTab === 'dashboard'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Sliders className="w-4 h-4" />
            주차 대시보드
          </button>
          <button
            onClick={() => setActiveTab('calendar')}
            className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-150 flex items-center gap-2 ${
              activeTab === 'calendar'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <CalendarDays className="w-4 h-4" />
            주차별 캘린더
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-150 flex items-center gap-2 ${
              activeTab === 'settings'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Settings className="w-4 h-4" />
            세부 설정 변경
          </button>
        </div>

        {/* Tab 1: DASHBOARD VIEW */}
        {activeTab === 'dashboard' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Column (2 spans wide): Main Weekly Info Cards */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              
              {/* Massive Weekly Highlight Card */}
              <div className="bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
                <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-12 translate-y-12 select-none">
                  <CalendarIcon className="w-80 h-80 text-white" />
                </div>
                
                <div className="relative z-10 flex flex-col h-full justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="bg-indigo-500/30 text-indigo-200 border border-indigo-400/20 text-xs px-3 py-1 rounded-full font-bold tracking-wide uppercase">
                        2026학년도 1학기
                      </span>
                      {academicStats.isOngoing && (
                        <span className="bg-emerald-500/30 text-emerald-300 border border-emerald-400/20 text-xs px-3 py-1 rounded-full font-bold tracking-wide">
                          학기 정상 진행 중
                        </span>
                      )}
                    </div>

                    <div className="mt-6">
                      <p className="text-slate-400 text-sm font-medium">현재 대학 학기 주차는</p>
                      <h2 className="text-4xl sm:text-5xl font-black text-white mt-1 leading-tight tracking-tight">
                        {academicStats.statusText}
                      </h2>
                    </div>

                    <p className="text-indigo-200/90 text-sm sm:text-base mt-4 bg-indigo-950/40 p-4 rounded-xl border border-indigo-800/30 font-medium">
                      💡 {encouragementMessage}
                    </p>
                  </div>

                  {/* Progress Indicators */}
                  <div className="mt-8 border-t border-indigo-800/40 pt-6">
                    <div className="flex justify-between items-center text-xs font-semibold text-indigo-200 mb-2">
                      <span>학기 시간 경과 ({academicStats.progressPercent}%)</span>
                      <span>
                        {academicStats.isBefore 
                          ? `개강까지 D-${Math.abs(academicStats.diffDays)}`
                          : academicStats.isAfter 
                            ? '학기 전과정 종강' 
                            : `${academicStats.diffDays + 1}일차 / 총 ${academicStats.totalDays}일`
                        }
                      </span>
                    </div>

                    {/* Progress Bar background */}
                    <div className="h-3 w-full bg-indigo-950/80 rounded-full overflow-hidden border border-indigo-800/20 p-[1px]">
                      <div 
                        className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-300 transition-all duration-500 ease-out" 
                        style={{ width: `${academicStats.progressPercent}%` }}
                      ></div>
                    </div>

                    {/* Grid of basic stats info */}
                    <div className="grid grid-cols-3 gap-2 mt-5 text-center">
                      <div className="bg-indigo-950/40 border border-indigo-800/30 p-3 rounded-2xl">
                        <span className="block text-slate-400 text-[10px] sm:text-xs font-semibold">전체 학기 길이</span>
                        <span className="text-sm sm:text-base font-extrabold text-white mt-0.5 block">{totalWeeks}주 (112일)</span>
                      </div>
                      <div className="bg-indigo-950/40 border border-indigo-800/30 p-3 rounded-2xl">
                        <span className="block text-slate-400 text-[10px] sm:text-xs font-semibold">현재 기준일</span>
                        <span className="text-xs sm:text-sm font-extrabold text-emerald-300 mt-0.5 block">5월 29일 금요일</span>
                      </div>
                      <div className="bg-indigo-950/40 border border-indigo-800/30 p-3 rounded-2xl">
                        <span className="block text-slate-400 text-[10px] sm:text-xs font-semibold">남은 종강까지</span>
                        <span className="text-sm sm:text-base font-extrabold text-white mt-0.5 block">
                          {academicStats.isBefore 
                            ? `${totalWeeks}주 전체` 
                            : academicStats.isAfter 
                              ? '종강 완료' 
                              : `${Math.max(0, totalWeeks - academicStats.currentWeek)}주 남음`
                          }
                        </span>
                      </div>
                    </div>

                  </div>
                </div>
              </div>

              {/* Time Travel Sandbox Controller */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <div className="p-1.5 bg-rose-50 rounded-lg text-rose-600 shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">날짜 시뮬레이터 (Time Travel)</h3>
                    <p className="text-xs text-slate-500 mt-0.5">날짜를 바꾸어 각 주차별 주차상태와 캘린더 위치를 바로 계산해보세요.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">임의 날짜 변경</label>
                    <input 
                      type="date"
                      value={currentSimDate}
                      onChange={(e) => setCurrentSimDate(e.target.value)}
                      className="w-full text-sm border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-white font-semibold"
                    />
                  </div>

                  {/* Preset quick slider buttons */}
                  <div className="space-y-2">
                    <span className="block text-xs font-bold text-slate-600">학기 주요 분기점 가기</span>
                    <div className="flex flex-wrap gap-1.5">
                      <button 
                        onClick={() => setCurrentSimDate('2026-03-02')}
                        className="text-xs bg-white hover:bg-slate-100 text-slate-700 px-2.5 py-1.5 rounded-lg border border-slate-200 transition font-medium"
                      >
                        개강일 (3/2)
                      </button>
                      <button 
                        onClick={() => setCurrentSimDate('2026-04-20')}
                        className="text-xs bg-white hover:bg-slate-100 text-slate-700 px-2.5 py-1.5 rounded-lg border border-slate-200 transition font-medium"
                      >
                        중간고사 (4/20)
                      </button>
                      <button 
                        onClick={() => setCurrentSimDate('2026-05-29')}
                        className="text-xs bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-2.5 py-1.5 rounded-lg border border-indigo-200/50 transition font-bold"
                      >
                        오늘기준 (5/29)
                      </button>
                      <button 
                        onClick={() => setCurrentSimDate('2026-06-19')}
                        className="text-xs bg-white hover:bg-slate-100 text-slate-700 px-2.5 py-1.5 rounded-lg border border-slate-200 transition font-medium"
                      >
                        종강예정 (6/19)
                      </button>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex justify-between items-center text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 text-slate-400" />
                    실제 서버 시간을 변경하지 않고 가상 렌더링만 진행됩니다.
                  </span>
                  <button 
                    onClick={() => {
                      setSemesterStart('2026-03-02');
                      setTotalWeeks(16);
                      setCurrentSimDate('2026-05-29');
                      setMilestones(DEFAULT_MILESTONES);
                    }}
                    className="flex items-center gap-1 hover:text-indigo-600 transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    설정 초기화
                  </button>
                </div>
              </div>

            </div>

            {/* Right Column (1 span wide): Milestones Timeline */}
            <div className="flex flex-col gap-6">
              
              {/* D-Day Timeline Section */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col h-full justify-between">
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-emerald-50 rounded-lg text-emerald-600 shrink-0">
                        <BookOpen className="w-5 h-5" />
                      </div>
                      <h3 className="font-bold text-slate-800">다가오는 주요 학사 일정</h3>
                    </div>
                    <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                      총 {milestones.length}개
                    </span>
                  </div>

                  {/* List of Timeline items */}
                  <div className="space-y-4">
                    {activeMilestones.map((milestone) => {
                      // Determine status colors based on D-Day
                      let dDayBadge = '';
                      let dotColor = 'bg-slate-400';
                      
                      if (milestone.dDay === 0) {
                        dDayBadge = 'bg-rose-500 text-white animate-pulse';
                        dotColor = 'bg-rose-500 ring-4 ring-rose-100';
                      } else if (milestone.dDay > 0) {
                        dDayBadge = 'bg-indigo-50 text-indigo-700 border border-indigo-100';
                        dotColor = milestone.type === 'exam' 
                          ? 'bg-rose-400 ring-4 ring-rose-50' 
                          : milestone.type === 'holiday'
                            ? 'bg-amber-400 ring-4 ring-amber-50'
                            : 'bg-indigo-400 ring-4 ring-indigo-50';
                      } else {
                        dDayBadge = 'bg-slate-100 text-slate-400';
                        dotColor = 'bg-slate-200';
                      }

                      return (
                        <div key={milestone.id} className="flex gap-4 relative group">
                          {/* Left Line Decoration */}
                          <div className="flex flex-col items-center">
                            <div className={`w-3.5 h-3.5 rounded-full z-10 ${dotColor} transition duration-200`}></div>
                            <div className="w-[1.5px] bg-slate-100 flex-1 my-1"></div>
                          </div>

                          {/* Content Detail */}
                          <div className="flex-1 pb-2">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h4 className={`text-sm font-bold ${milestone.dDay < 0 ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                                  {milestone.label}
                                </h4>
                                <span className="text-xs text-slate-400 font-medium block mt-0.5">
                                  {milestone.date}
                                </span>
                              </div>
                              
                              <span className={`text-xs font-black px-2.5 py-1 rounded-lg shrink-0 ${dDayBadge}`}>
                                {milestone.dDay === 0 
                                  ? 'D-DAY' 
                                  : milestone.dDay > 0 
                                    ? `D-${milestone.dDay}` 
                                    : `완료`
                                }
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Inline Milestone Creation inside Sidebar */}
                <form onSubmit={handleAddMilestone} className="mt-6 pt-6 border-t border-slate-100">
                  <h4 className="text-xs font-black text-slate-700 mb-3 tracking-wide uppercase">학사/개인일정 직접 추가</h4>
                  <div className="space-y-2.5">
                    <input 
                      type="text"
                      placeholder="일정 이름 입력 (예: 과제 제출일 📝)"
                      value={newMilestoneLabel}
                      onChange={(e) => setNewMilestoneLabel(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-slate-50 font-medium"
                    />
                    
                    <div className="grid grid-cols-2 gap-2">
                      <input 
                        type="date"
                        value={newMilestoneDate}
                        onChange={(e) => setNewMilestoneDate(e.target.value)}
                        className="text-xs border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-slate-50 font-semibold"
                      />
                      <select
                        value={newMilestoneType}
                        onChange={(e) => setNewMilestoneType(e.target.value)}
                        className="text-xs border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-slate-50 font-semibold"
                      >
                        <option value="general">일반 학사</option>
                        <option value="exam">시험/과제</option>
                        <option value="holiday">공휴일/휴무</option>
                      </select>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-1 transition"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      일정 리스트 추가
                    </button>
                  </div>
                </form>

              </div>

            </div>

          </div>
        )}

        {/* Tab 2: CALENDAR VIEW */}
        {activeTab === 'calendar' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-6 shadow-sm">
            
            {/* Calendar Control Header */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6 pb-6 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
                  <CalendarIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-800">학기 주차별 월간 캘린더</h3>
                  <p className="text-xs text-slate-500 mt-0.5">매주 좌측에 현재 학기가 몇 주차인지 직관적으로 보여줍니다.</p>
                </div>
              </div>

              {/* Month Switcher buttons */}
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setNavDate(new Date(navDate.getFullYear(), navDate.getMonth() - 1, 1))}
                  className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-sm font-extrabold text-slate-800 min-w-[100px] text-center">
                  {navDate.getFullYear()}년 {navDate.getMonth() + 1}월
                </span>
                <button 
                  onClick={() => setNavDate(new Date(navDate.getFullYear(), navDate.getMonth() + 1, 1))}
                  className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    const sim = new Date(currentSimDate);
                    setNavDate(new Date(sim.getFullYear(), sim.getMonth(), 1));
                  }}
                  className="text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100/70 border border-indigo-100/80 px-2.5 py-2 rounded-lg transition"
                >
                  시뮬레이션 달로 가기
                </button>
              </div>
            </div>

            {/* Grid Layout Container */}
            <div className="overflow-x-auto">
              <div className="min-w-[760px]">
                
                {/* Week Day Header Row (with extra column for semester week index) */}
                <div className="grid grid-cols-8 gap-2 mb-2 text-center">
                  {/* Extra col */}
                  <div className="text-xs font-black text-indigo-600 bg-indigo-50 py-2 rounded-lg border border-indigo-100">
                    학기 주차
                  </div>
                  {['월', '화', '수', '목', '금', '토', '일'].map((day, idx) => (
                    <div 
                      key={day} 
                      className={`text-xs font-extrabold py-2 rounded-lg ${
                        idx === 5 ? 'text-blue-500' : idx === 6 ? 'text-red-500' : 'text-slate-500'
                      }`}
                    >
                      {day}요일
                    </div>
                  ))}
                </div>

                {/* Calendar Days Body Grid */}
                <div className="space-y-2">
                  {calendarWeeksGrid.map((week, weekIdx) => {
                    // Determine how to display the Academic Week index cell on the left
                    let weekLabelText = '';
                    let weekLabelStyle = '';
                    
                    if (week.academicWeek < 1) {
                      weekLabelText = '개강전';
                      weekLabelStyle = 'bg-slate-100 text-slate-400 border border-slate-200/60';
                    } else if (week.academicWeek > totalWeeks) {
                      weekLabelText = '방학';
                      weekLabelStyle = 'bg-emerald-50 text-emerald-600 border border-emerald-100';
                    } else {
                      weekLabelText = `${week.academicWeek}주차`;
                      // Highlight current simulation week
                      if (week.academicWeek === academicStats.currentWeek && academicStats.isOngoing) {
                        weekLabelText = `${week.academicWeek}주차 ⚡`;
                        weekLabelStyle = 'bg-indigo-600 text-white border border-indigo-700 shadow-sm font-black scale-[1.02] transform';
                      } else {
                        weekLabelStyle = 'bg-indigo-50 text-indigo-700 border border-indigo-100 font-bold';
                      }
                    }

                    return (
                      <div key={weekIdx} className="grid grid-cols-8 gap-2">
                        
                        {/* Weekly Track Column Indicator */}
                        <div className={`flex items-center justify-center text-xs rounded-xl p-2 transition-all ${weekLabelStyle}`}>
                          {weekLabelText}
                        </div>

                        {/* 7 Days of this week */}
                        {week.days.map((dayObj, dayIdx) => {
                          const isToday = dayObj.formattedStr === currentSimDate;
                          const milestonesOnDay = milestones.filter(m => m.date === dayObj.formattedStr);
                          
                          // Style calculation
                          let bgStyle = 'bg-white hover:bg-slate-50';
                          let textStyle = dayObj.isCurrentMonth ? 'text-slate-800' : 'text-slate-300';
                          let borderStyle = 'border-slate-200/80';

                          if (isToday) {
                            bgStyle = 'bg-indigo-50/40';
                            borderStyle = 'border-indigo-600 ring-2 ring-indigo-600/20';
                          }

                          return (
                            <div 
                              key={dayObj.formattedStr} 
                              className={`border rounded-xl p-2.5 min-h-[90px] flex flex-col justify-between transition-all ${bgStyle} ${borderStyle}`}
                            >
                              {/* Date Indicator header */}
                              <div className="flex justify-between items-center">
                                <span className={`text-xs font-extrabold ${textStyle} ${
                                  isToday ? 'bg-indigo-600 text-white w-5 h-5 flex items-center justify-center rounded-full font-black' : ''
                                }`}>
                                  {dayObj.date.getDate()}
                                </span>
                                
                                {/* Quick Mini Indicator if it's Semester Start or End */}
                                {dayObj.formattedStr === semesterStart && (
                                  <span className="text-[9px] bg-indigo-100 text-indigo-700 font-black px-1 py-0.2 rounded">개강일</span>
                                )}
                              </div>

                              {/* Milestones inside this day */}
                              <div className="mt-1.5 space-y-1 overflow-y-auto max-h-[50px]">
                                {milestonesOnDay.map((m) => {
                                  let typeColor = 'bg-indigo-50 text-indigo-700 border-indigo-100';
                                  if (m.type === 'exam') typeColor = 'bg-rose-50 text-rose-700 border-rose-100 font-semibold';
                                  if (m.type === 'holiday') typeColor = 'bg-amber-50 text-amber-700 border-amber-100';
                                  if (m.type === 'start' || m.type === 'end') typeColor = 'bg-emerald-50 text-emerald-800 border-emerald-150 font-black';

                                  return (
                                    <div 
                                      key={m.id} 
                                      className={`text-[10px] p-1 rounded-md border truncate leading-tight ${typeColor}`}
                                      title={m.label}
                                    >
                                      {m.label}
                                    </div>
                                  );
                                })}
                              </div>

                            </div>
                          );
                        })}

                      </div>
                    );
                  })}
                </div>

              </div>
            </div>

            {/* Quick Map Legend */}
            <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap gap-4 items-center justify-center text-xs text-slate-500 font-medium">
              <span className="font-bold text-slate-700">색상 가이드:</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-indigo-50 border border-indigo-200 rounded"></span> 일반 학사일정</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-rose-50 border border-rose-200 rounded"></span> 시험 및 평가</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-amber-50 border border-amber-200 rounded"></span> 휴일 및 공휴일</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-emerald-50 border border-emerald-200 rounded"></span> 개강/종강</span>
              <span className="flex items-center gap-1.5"><span className="w-5 h-2 bg-indigo-100 border border-indigo-300 rounded"></span> 시뮬레이션 해당 주차 row</span>
            </div>

          </div>
        )}

        {/* Tab 3: SETTINGS VIEW */}
        {activeTab === 'settings' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Left side settings configurations */}
            <div className="md:col-span-2 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
                  <Settings className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-800">학기 기본 캘린더 세부 설정</h3>
                  <p className="text-xs text-slate-500 mt-0.5">자신의 대학교 학기 방식에 맞춤형으로 캘린더 룰을 바꿀 수 있습니다.</p>
                </div>
              </div>

              {/* Grid settings input controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-2 uppercase tracking-wide">학기 시작일 (개강일 월요일)</label>
                  <input 
                    type="date"
                    value={semesterStart}
                    onChange={(e) => setSemesterStart(e.target.value)}
                    className="w-full text-sm border border-slate-200 rounded-lg p-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-slate-50 font-semibold"
                  />
                  <p className="text-[11px] text-slate-400 mt-1.5">
                    * 일반적으로 3월 또는 9월 개강 주차의 월요일로 매칭합니다.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-2 uppercase tracking-wide">학기 총 운영 주차 수</label>
                  <div className="flex gap-2">
                    {[15, 16, 17].map((wk) => (
                      <button
                        key={wk}
                        type="button"
                        onClick={() => setTotalWeeks(wk)}
                        className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition border ${
                          totalWeeks === wk
                            ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {wk}주제 ({wk * 7}일)
                      </button>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1.5">
                    * 한국 대학들은 대부분 15주 또는 16주 학사제를 채택하고 있습니다.
                  </p>
                </div>
              </div>

              {/* Active list of Milestones to remove or edit */}
              <div className="pt-6 border-t border-slate-100">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-xs font-black text-slate-700 tracking-wide uppercase">등록된 전체 학사 일정 편집</h4>
                  <button 
                    type="button"
                    onClick={() => setMilestones([])}
                    className="text-xs font-bold text-rose-600 hover:text-rose-700"
                  >
                    일정 전체 삭제
                  </button>
                </div>

                <div className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50">
                  <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                    <thead className="bg-slate-100 text-slate-700 font-extrabold uppercase">
                      <tr>
                        <th className="px-4 py-3">날짜</th>
                        <th className="px-4 py-3">일정명</th>
                        <th className="px-4 py-3">유형</th>
                        <th className="px-4 py-3 text-right">관리</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {milestones.length === 0 ? (
                        <tr>
                          <td colSpan="4" className="px-4 py-8 text-center text-slate-400 font-medium">
                            등록된 일정이 없습니다. 일정을 새로 추가해 보세요.
                          </td>
                        </tr>
                      ) : (
                        milestones.map((m) => (
                          <tr key={m.id} className="hover:bg-slate-50/50 transition">
                            <td className="px-4 py-3 font-semibold text-slate-900">{m.date}</td>
                            <td className="px-4 py-3 font-medium text-slate-700">{m.label}</td>
                            <td className="px-4 py-3">
                              <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                                m.type === 'exam' 
                                  ? 'bg-rose-100 text-rose-800' 
                                  : m.type === 'holiday' 
                                    ? 'bg-amber-100 text-amber-800'
                                    : m.type === 'start' || m.type === 'end'
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-slate-100 text-slate-800'
                              }`}>
                                {m.type === 'exam' ? '평가' : m.type === 'holiday' ? '휴일' : m.type === 'start' || m.type === 'end' ? '학기기점' : '일반'}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <button
                                onClick={() => handleRemoveMilestone(m.id)}
                                className="text-slate-400 hover:text-rose-600 p-1 rounded transition"
                                title="삭제하기"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>

            {/* Quick Academic Tips / Explainer */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-amber-50 rounded-lg text-amber-600 shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-800">한국 대학 학사 운영 정보</h3>
              </div>

              <div className="space-y-3.5 text-xs text-slate-600 leading-relaxed">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/50">
                  <strong className="block text-slate-800 mb-1">📅 개강 공식 규칙</strong>
                  고등교육법 시행령 및 일반 대학 규정에 따르면, 제1학기는 보통 3월 2일경 개강하며, 제2학기는 9월 1일경 시작하는 것이 보편적입니다.
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/50">
                  <strong className="block text-slate-800 mb-1">📝 학점당 이수 시간</strong>
                  기본적으로 매 학기당 15주 이상의 수업 시수를 채워야만 학점 인정을 받을 수 있으므로, 대다수의 대학교들이 보강주 또는 시험 주차를 포함해 최소 15주 또는 16주의 학사 운영 기간을 편성합니다.
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/50">
                  <strong className="block text-slate-800 mb-1">📚 시험 주차 편성</strong>
                  통상 8주차에 중간고사가 치러지고, 마지막 15주차 혹은 16주차에 기말고사가 실시되어 곧바로 성적 처리와 함께 즐거운 방학으로 연결됩니다.
                </div>
              </div>
            </div>

          </div>
        )}

      </main>

      {/* App Minimal Footer */}
      <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 py-6 mt-12">
        <div className="max-w-6xl mx-auto px-4 text-center space-y-2">
          <p className="text-xs">
            © 2026 Campus Semester Tracker. 이 애플리케이션은 한국의 15주/16주 학사 연도를 기준으로 설계되었습니다.
          </p>
          <p className="text-[10px] text-slate-500">
            시뮬레이션 시간 및 디데이 카운팅은 브라우저 가상 타임라인을 참고하여 정확하게 동기화되어 계산되고 있습니다.
          </p>
        </div>
      </footer>

    </div>
  );
}