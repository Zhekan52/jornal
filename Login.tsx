import React, { useState, useMemo, useRef, useCallback } from 'react';
import { useData } from '../context';
import {
  Calendar, Settings, Plus, X, TrendingUp, TrendingDown, AlertTriangle,
  ChevronLeft, ChevronRight, Edit2, Trash2, CheckCircle
} from 'lucide-react';
import { SUBJECTS, MONTH_NAMES, MONTH_NAMES_GEN, DAY_NAMES, getWeekDates, formatDate } from '../data';

type Tab = 'grades' | 'topics' | 'attendance';
type ViewMode = 'month' | 'week';

interface JournalStats {
  totalGrades: number;
  avgGrade: number;
  attendance: number;
  homeworkCompletion: number;
}

export const Journal: React.FC = () => {
  const {
    students, grades, setGrades, diaryEntries, setDiaryEntries, lessons,
    journalColumns, setJournalColumns, lessonTypes, setLessonTypes,
    customLessonTypes, attendance, setAttendance, tests,
    testAttempts, testRetakes, setTestRetakes,
    blackAndWhiteMode, setBlackAndWhiteMode, compactMode, setCompactMode,
  } = useData();

  const [selectedSubject, setSelectedSubject] = useState(SUBJECTS[0]);
  const [journalTab, setJournalTab] = useState<Tab>('grades');
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [expandedStudents, setExpandedStudents] = useState<Set<string>>(new Set());
  const [showStats, setShowStats] = useState(true);

  const sortedStudents = useMemo(() =>
    [...students].sort((a, b) => `${a.lastName} ${a.firstName}`.localeCompare(`${b.lastName} ${b.firstName}`)),
    [students]
  );

  const getJournalStats = useCallback((): JournalStats => {
    const subjectGrades = grades.filter(g => g.subject === selectedSubject);
    const totalGrades = subjectGrades.length;
    const avgGrade = totalGrades > 0 ? subjectGrades.reduce((sum, g) => sum + g.value, 0) / totalGrades : 0;
    
    const subjectAttendance = attendance.filter(a => a.subject === selectedSubject);
    const attendance = subjectAttendance.length;
    
    const subjectDiary = diaryEntries.filter(e => e.subject === selectedSubject);
    const homeworkCompletion = subjectDiary.filter(e => e.homework && e.checkHomework).length;
    
    return { totalGrades, avgGrade, attendance, homeworkCompletion };
  }, [selectedSubject, grades, attendance, diaryEntries]);

  const toggleStudentExpanded = (studentId: string) => {
    setExpandedStudents(prev => {
      const newSet = new Set(prev);
      if (newSet.has(studentId)) {
        newSet.delete(studentId);
      } else {
        newSet.add(studentId);
      }
      return newSet;
    });
  };

  const getGradeColor = (grade: number): string => {
    if (grade === 5) return 'text-green-600 bg-green-50 border-green-200';
    if (grade === 4) return 'text-blue-600 bg-blue-50 border-blue-200';
    if (grade === 3) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const getAttendanceColor = (type: string): string => {
    const colors: Record<string, string> = {
      'Н': 'bg-green-100 text-green-700 border-green-200',
      'УП': 'bg-blue-100 text-blue-700 border-blue-200',
      'Б': 'bg-yellow-100 text-yellow-700 border-yellow-200',
      'ОП': 'bg-purple-100 text-purple-700 border-purple-200',
    };
    return colors[type] || 'bg-gray-100 text-gray-700 border-gray-200';
  };

  return (
    <div className={`min-h-screen bg-zinc-50 ${blackAndWhiteMode ? 'grayscale' : ''} ${compactMode ? 'text-sm' : ''}`}>
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-lg border-b border-zinc-200/60 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl gradient-secondary flex items-center justify-center shadow-lg">
                <Calendar className="w-5 h-5 text-white" />
              </div>
              <h1 className="font-bold text-zinc-900 text-xl">Журнал успеваемости</h1>
            </div>
            
            <div className="flex items-center gap-3">
              <select 
                value={selectedSubject} 
                onChange={e => setSelectedSubject(e.target.value)}
                className="px-4 py-2 bg-white border border-zinc-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 bg-white rounded-lg border border-zinc-200 p-1">
                {(['grades', 'topics', 'attendance'] as const).map(tab => (
                  <button 
                    key={tab} 
                    onClick={() => setJournalTab(tab)}
                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                      journalTab === tab 
                        ? 'bg-blue-600 text-white shadow-md' 
                        : 'text-zinc-600 hover:bg-zinc-100'
                    }`}
                  >
                    {tab === 'grades' ? 'Оценки' : tab === 'topics' ? 'Темы' : 'Посещаемость'}
                  </button>
                ))}
              </div>
              
              <button 
                onClick={() => setShowStats(!showStats)}
                className={`p-2 rounded-lg transition-colors ${
                  showStats 
                    ? 'bg-blue-600 text-white' 
                    : 'text-zinc-600 hover:bg-zinc-100'
                }`}
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Stats Cards */}
      {showStats && (
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h2 className="text-2xl font-bold text-zinc-900 mb-6">Настройки журнала</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                       
            {/* Чёрно-белый режим */}
            <div className="bg-white rounded-2xl border border-zinc-200 p-6 card-shadow flex items-center justify-between">
                <h3 className="font-semibold text-zinc-900">Ч/Б режим</h3>
                <label className="inline-flex items-center cursor-pointer">
                    <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={blackAndWhiteMode}
                        onChange={() => setBlackAndWhiteMode(!blackAndWhiteMode)}
                    />
                    <div className="relative w-11 h-6 bg-zinc-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-zinc-600 peer-checked:bg-blue-600"></div>
                </label>
            </div>

            {/* Компактный режим */}
            <div className="bg-white rounded-2xl border border-zinc-200 p-6 card-shadow flex items-center justify-between">
                <h3 className="font-semibold text-zinc-900">Компактный режим</h3>
                <label className="inline-flex items-center cursor-pointer">
                    <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={compactMode}
                        onChange={() => setCompactMode(!compactMode)}
                    />
                    <div className="relative w-11 h-6 bg-zinc-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-zinc-600 peer-checked:bg-blue-600"></div>
                </label>
            </div>

            {/* Временная проверка: Ч/Б режим */}
            <div className="bg-orange-100 rounded-2xl border border-orange-200 p-6">
                <h3 className="font-semibold text-orange-900">Ч/Б режим (ТЕСТ)</h3>
            </div>

            {/* Временная проверка: Компактный режим */}
            <div className="bg-orange-100 rounded-2xl border border-orange-200 p-6">
                <h3 className="font-semibold text-orange-900">Компактный режим (ТЕСТ)</h3>
            </div>

            {/* Заглушки для "Тренд" и "Давно не спрашивали" }
            <div className="bg-white rounded-2xl border border-zinc-200 p-6 card-shadow flex items-center justify-between">
                <h3 className="font-semibold text-zinc-900">Тренд</h3>
                <TrendingUp className="w-6 h-6 text-zinc-500" />
            </div>

            <div className="bg-white rounded-2xl border border-zinc-200 p-6 card-shadow flex items-center justify-between">
                <h3 className="font-semibold text-zinc-900">Давно не спрашивали</h3>
                <AlertTriangle className="w-6 h-6 text-amber-500" />
            </div>

          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {journalTab === 'grades' && (
          <div className="bg-white rounded-2xl border border-zinc-200 card-shadow">
            <div className="px-6 py-4 border-b border-zinc-200 bg-zinc-50">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-zinc-900">Оценки по {selectedSubject}</h2>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setViewMode(viewMode === 'month' ? 'week' : 'month')}
                    className="px-3 py-1.5 text-sm font-medium rounded-lg bg-zinc-100 hover:bg-zinc-200 transition-colors"
                  >
                    {viewMode === 'month' ? 'Неделя' : 'Месяц'}
                  </button>
                </div>
              </div>
            </div>

            <div className="p-6">
              <div className="space-y-4">
                {sortedStudents.map((student, idx) => {
                  const studentGrades = grades.filter(g => g.studentId === student.id && g.subject === selectedSubject);
                  const avgGrade = studentGrades.length > 0 ? studentGrades.reduce((sum, g) => sum + g.value, 0) / studentGrades.length : 0;
                  const lastGrade = studentGrades.sort((a, b) => b.date.localeCompare(a.date))[0];
                  const daysSinceLastGrade = lastGrade ? Math.floor((Date.now() - new Date(lastGrade.date).getTime()) / 86400000) : 999;

                  return (
                    <div key={student.id} className="border border-zinc-200 rounded-xl p-4 hover:shadow-md transition-all">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-zinc-100 flex items-center justify-center text-sm font-bold text-zinc-600">
                            {idx + 1}
                          </div>
                          <div>
                            <div className="font-semibold text-zinc-900">{student.lastName} {student.firstName}</div>
                            <div className="text-sm text-zinc-500">ID: {student.id}</div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <div className="text-sm text-zinc-500">
                            Средний: <span className="font-semibold text-zinc-700">{avgGrade.toFixed(1)}</span>
                          </div>
                          {daysSinceLastGrade > 14 && (
                            <div className="flex items-center gap-1 text-amber-600">
                              <AlertTriangle className="w-4 h-4" />
                              <span className="text-xs">{daysSinceLastGrade} дн. без оценок</span>
                            </div>
                          )}
                        </div>

                        <button
                          onClick={() => toggleStudentExpanded(student.id)}
                          className="p-1.5 rounded-lg hover:bg-zinc-100 transition-colors"
                        >
                          <ChevronRight className={`w-4 h-4 transition-transform ${expandedStudents.has(student.id) ? 'rotate-90' : ''}`} />
                        </button>
                      </div>
                    </div>

                    {expandedStudents.has(student.id) && (
                      <div className="mt-4 pl-12 border-t border-zinc-200 pt-4">
                        <div className="space-y-2">
                          <h4 className="font-semibold text-zinc-900 mb-3">Последние оценки</h4>
                          {studentGrades.slice(0, 5).map((grade, idx) => (
                            <div key={grade.id} className="flex items-center justify-between p-3 bg-zinc-50 rounded-lg">
                              <div className="flex items-center gap-3">
                                <span className="text-sm text-zinc-500">{formatDate(grade.date)}</span>
                                <span className={`px-2 py-1 rounded text-xs font-medium ${getGradeColor(grade.value)}`}>
                                  {grade.value}
                                </span>
                              </div>
                              <div className="text-sm font-medium text-zinc-900">{grade.lessonNumber ? `Урок ${grade.lessonNumber}` : 'Основная'}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                })}
              </div>
            </div>
          </div>
        )}

        {journalTab === 'topics' && (
          <div className="bg-white rounded-2xl border border-zinc-200 card-shadow">
            <div className="px-6 py-4 border-b border-zinc-200 bg-zinc-50">
              <h2 className="text-xl font-bold text-zinc-900">Темы и домашние задания по {selectedSubject}</h2>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {lessons
                  .filter(l => l.subject === selectedSubject)
                  .sort((a, b) => a.date.localeCompare(b.date))
                  .map((lesson, idx) => {
                    const entry = diaryEntries.find(e => e.date === lesson.date && e.subject === selectedSubject && e.lessonNumber === lesson.lessonNumber);
                    
                    return (
                      <div key={`${lesson.date}_${lesson.lessonNumber}`} className="border border-zinc-200 rounded-xl p-4 hover:shadow-md transition-all">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <span className="text-sm text-zinc-500">{formatDate(lesson.date)}</span>
                            <span className="px-2 py-1 bg-zinc-100 rounded text-xs font-medium text-zinc-600">
                              Урок {lesson.lessonNumber}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-zinc-900">{lesson.subject}</span>
                            {lesson.customType && (
                              <span className={`px-2 py-1 rounded text-xs font-medium ${lesson.customType.color}`}>
                                {lesson.customType.short}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div>
                            <label className="block text-sm font-medium text-zinc-700 mb-2">Тема урока</label>
                            <input
                              type="text"
                              value={entry?.topic || ''}
                              onChange={e => {
                                const newEntry = entry ? { ...entry, topic: e.target.value } : {
                                  id: `de${Date.now()}${Math.random().toString(36).slice(2, 6)}`,
                                  date: lesson.date,
                                  lessonNumber: lesson.lessonNumber,
                                  subject: selectedSubject,
                                  topic: e.target.value,
                                  homework: entry?.homework || '',
                                  checkHomework: entry?.checkHomework || false
                                };
                                setDiaryEntries(prev => {
                                  const existing = prev.find(d => d.date === newEntry.date && d.subject === selectedSubject && d.lessonNumber === newEntry.lessonNumber);
                                  if (existing) return prev.map(d => d.id === existing.id ? newEntry : d);
                                  return [...prev, newEntry];
                                });
                              }}
                              className="w-full px-3 py-2 border border-zinc-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                              placeholder="Введите тему урока..."
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-zinc-700 mb-2">Домашнее задание</label>
                            <textarea
                              value={entry?.homework || ''}
                              onChange={e => {
                                const newEntry = entry ? { ...entry, homework: e.target.value } : {
                                  id: `de${Date.now()}${Math.random().toString(36).slice(2, 6)}`,
                                  date: lesson.date,
                                  lessonNumber: lesson.lessonNumber,
                                  subject: selectedSubject,
                                  topic: entry?.topic || '',
                                  homework: e.target.value,
                                  checkHomework: entry?.checkHomework || false
                                };
                                setDiaryEntries(prev => {
                                  const existing = prev.find(d => d.date === newEntry.date && d.subject === selectedSubject && d.lessonNumber === newEntry.lessonNumber);
                                  if (existing) return prev.map(d => d.id === existing.id ? newEntry : d);
                                  return [...prev, newEntry];
                                });
                              }}
                              className="w-full px-3 py-2 border border-zinc-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
                              rows={3}
                              placeholder="Введите домашнее задание..."
                            />
                          </div>

                          <div className="flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={entry?.checkHomework || false}
                              onChange={e => {
                                const newEntry = entry ? { ...entry, checkHomework: e.target.checked } : {
                                  id: `de${Date.now()}${Math.random().toString(36).slice(2, 6)}`,
                                  date: lesson.date,
                                  lessonNumber: lesson.lessonNumber,
                                  subject: selectedSubject,
                                  topic: entry?.topic || '',
                                  homework: entry?.homework || '',
                                  checkHomework: e.target.checked
                                };
                                setDiaryEntries(prev => {
                                  const existing = prev.find(d => d.date === newEntry.date && d.subject === selectedSubject && d.lessonNumber === newEntry.lessonNumber);
                                  if (existing) return prev.map(d => d.id === existing.id ? newEntry : d);
                                  return [...prev, newEntry];
                                });
                              }}
                              className="w-4 h-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-500"
                            />
                            <label className="text-sm text-zinc-700">Проверено</label>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        )}

        {journalTab === 'attendance' && (
          <div className="bg-white rounded-2xl border border-zinc-200 card-shadow">
            <div className="px-6 py-4 border-b border-zinc-200 bg-zinc-50">
              <h2 className="text-xl font-bold text-zinc-900">Посещаемость по {selectedSubject}</h2>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {lessons
                  .filter(l => l.subject === selectedSubject)
                  .sort((a, b) => a.date.localeCompare(b.date))
                  .map((lesson, idx) => (
                    <div key={`${lesson.date}_${lesson.lessonNumber}`} className="border border-zinc-200 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <span className="text-sm text-zinc-500">{formatDate(lesson.date)}</span>
                          <span className="px-2 py-1 bg-zinc-100 rounded text-xs font-medium text-zinc-600">
                            Урок {lesson.lessonNumber}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {sortedStudents.map(student => {
                          const attendanceRecord = attendance.find(a => 
                            a.studentId === student.id && 
                            a.date === lesson.date && 
                            a.subject === selectedSubject
                          );
                          const attendanceType = attendanceRecord?.type || '';

                          return (
                            <div key={student.id} className="flex items-center justify-between p-3 bg-zinc-50 rounded-lg">
                              <div className="flex items-center gap-3">
                                <span className="text-sm font-medium text-zinc-900">{student.lastName} {student.firstName}</span>
                              </div>
                              <button
                                onClick={() => {
                                  const newAttendance = {
                                    id: `at${Date.now()}${Math.random().toString(36).slice(2, 6)}`,
                                    studentId: student.id,
                                    date: lesson.date,
                                    subject: selectedSubject,
                                    type: attendanceType === 'Н' ? 'УП' : attendanceType === 'УП' ? 'Б' : 'ОП'
                                  };
                                  setAttendance(prev => {
                                    const existing = prev.find(a => 
                                      a.studentId === student.id && 
                                      a.date === lesson.date && 
                                      a.subject === selectedSubject
                                    );
                                    if (existing) {
                                      return prev.map(a => a.id === existing.id ? newAttendance : a);
                                    }
                                    return [...prev, newAttendance];
                                  });
                                }}
                                className={`w-full px-3 py-2 rounded-lg text-sm font-medium transition-colors ${getAttendanceColor(attendanceType)}`}
                              >
                                {attendanceType || '—'}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
