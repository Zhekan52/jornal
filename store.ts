port React, { useState, useRef } from 'react';
import { useData } from '../context';
import {
  Plus, Edit2, Trash2, X, Save, Clock, FileText, Image, Type,
  CheckCircle, List, AlignLeft, ChevronDown, ChevronUp, Upload, Eye,
  SquareRoot, Sigma, Pi, Superscript, Subscript, Divide, Plus as PlusIcon, Minus, Equal
} from 'lucide-react';
import { type Test, type TestQuestion, SUBJECTS } from '../data';
import katex from 'katex';

export const TestsManager: React.FC = () => {
  const { tests, setTests, lessons } = useData();
  const [editingTest, setEditingTest] = useState<Test | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const deleteTest = (id: string) => {
    setTests(prev => prev.filter(t => t.id !== id));
  };

  const startCreate = () => {
    const newTest: Test = {
      id: `t${Date.now()}`,
      title: '',
      subject: SUBJECTS[0],
      timeLimit: 0,
      gradingScale: [
        { minPercent: 90, grade: 5 },
        { minPercent: 70, grade: 4 },
        { minPercent: 50, grade: 3 },
        { minPercent: 0, grade: 2 },
      ],
      questions: [],
      variants: [],
      useVariants: false,
      createdAt: new Date().toISOString(),
    };
    setEditingTest(newTest);
    setIsCreating(true);
  };

  const startEdit = (test: Test) => {
    setEditingTest({
      ...test,
      questions: test.questions.map(q => ({ ...q, options: q.options.map(o => ({ ...o })) })),
      variants: test.variants || [],
      useVariants: test.useVariants || false,
    });
    setIsCreating(false);
  };

  const saveTest = (test: Test) => {
    if (isCreating) {
      setTests(prev => [...prev, test]);
    } else {
      setTests(prev => prev.map(t => t.id === test.id ? test : t));
    }
    setEditingTest(null);
    setIsCreating(false);
  };

  if (editingTest) {
    return <TestEditor test={editingTest} onSave={saveTest} onCancel={() => { setEditingTest(null); setIsCreating(false); }} />;
  }

  return (
    <div className="animate-fadeIn">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Тесты</h2>
        <button onClick={startCreate}
          className="flex items-center gap-2 px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors text-sm font-medium">
          <Plus className="w-4 h-4" /> Создать тест
        </button>
      </div>

      {tests.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-12 text-center">
          <FileText className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
          <p className="text-gray-500 dark:text-gray-400 text-lg">Нет тестов</p>
          <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">Создайте первый тест</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {tests.map(test => {
            const assignedLesson = lessons.find(l => l.id === test.assignedLessonId);
            const totalPoints = test.questions.reduce((s, q) => s + q.points, 0);
            const variantsInfo = test.useVariants
              ? `${test.variants.length} вариант${test.variants.length === 1 ? '' : test.variants.length > 1 && test.variants.length < 5 ? 'а' : 'ов'}`
              : null;
            return (
              <div key={test.id} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm hover:shadow-md transition-all">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 dark:text-white text-lg">{test.title || 'Без названия'}</h3>
                    <div className="flex flex-wrap items-center gap-3 mt-2">
                      <span className="px-2.5 py-1 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 rounded-lg text-xs font-medium">
                        {test.subject}
                      </span>
                      {test.useVariants ? (
                        <span className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                          <FileText className="w-3.5 h-3.5" /> {variantsInfo}
                        </span>
                      ) : (
                        <span className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                          <FileText className="w-3.5 h-3.5" /> {test.questions.length} вопросов
                        </span>
                      )}
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {totalPoints} баллов
                      </span>
                      {test.timeLimit > 0 && (
                        <span className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> {test.timeLimit} мин
                        </span>
                      )}
                      {test.useVariants && (
                        <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-lg text-xs font-medium">
                          Варианты
                        </span>
                      )}
                      {assignedLesson && (
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          📌 {assignedLesson.subject}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => startEdit(test)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <Edit2 className="w-4 h-4 text-gray-500" />
                    </button>
                    <button onClick={() => deleteTest(test.id)} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ==================== TEST EDITOR ====================

interface TestEditorProps {
  test: Test;
  onSave: (test: Test) => void;
  onCancel: () => void;
}

const TestEditor: React.FC<TestEditorProps> = ({ test: initialTest, onSave, onCancel }) => {
  const { lessons } = useData();
  const [test, setTest] = useState<Test>(initialTest);
  const [expandedQ, setExpandedQ] = useState<string | null>(null);
  const [editingVariantId, setEditingVariantId] = useState<string | null>(null);

  const updateTest = (updates: Partial<Test>) => {
    setTest(prev => ({ ...prev, ...updates }));
  };

  const addQuestion = (type: 'single' | 'multiple' | 'text') => {
    const newQ: TestQuestion = {
      id: `q${Date.now()}`,
      type,
      text: '',
      options: type !== 'text' ? [
        { id: `o${Date.now()}a`, text: '', correct: false },
        { id: `o${Date.now()}b`, text: '', correct: false },
      ] : [],
      correctAnswer: type === 'text' ? '' : undefined,
      points: 1,
    };
    updateEditingVariantQuestions([...getEditingVariantQuestions(), newQ]);
    setExpandedQ(newQ.id);
  };

  const updateQuestion = (qId: string, updates: Partial<TestQuestion>) => {
    updateEditingVariantQuestions(
      getEditingVariantQuestions().map(q => q.id === qId ? { ...q, ...updates } : q)
    );
  };

  const deleteQuestion = (qId: string) => {
    updateEditingVariantQuestions(getEditingVariantQuestions().filter(q => q.id !== qId));
  };

  const addOption = (qId: string) => {
    const q = test.questions.find(q => q.id === qId);
    if (!q) return;
    updateQuestion(qId, {
      options: [...q.options, { id: `o${Date.now()}`, text: '', correct: false }],
    });
  };

  const updateOption = (qId: string, optId: string, updates: { text?: string; correct?: boolean }) => {
    const q = test.questions.find(q => q.id === qId);
    if (!q) return;
    let newOptions = q.options.map(o => o.id === optId ? { ...o, ...updates } : o);
    if (q.type === 'single' && updates.correct === true) {
      newOptions = newOptions.map(o => ({ ...o, correct: o.id === optId }));
    }
    updateQuestion(qId, { options: newOptions });
  };

  const deleteOption = (qId: string, optId: string) => {
    const q = test.questions.find(q => q.id === qId);
    if (!q) return;
    updateQuestion(qId, { options: q.options.filter(o => o.id !== optId) });
  };

  const updateGradingScale = (idx: number, field: 'minPercent' | 'grade', value: number) => {
    const newScale = [...test.gradingScale];
    newScale[idx] = { ...newScale[idx], [field]: value };
    updateTest({ gradingScale: newScale });
  };

  // Variant management functions
  const addVariant = () => {
    const newVariant = {
      id: `v${Date.now()}`,
      name: `Вариант ${test.variants.length + 1}`,
      questions: [],
    };
    updateTest({ variants: [...test.variants, newVariant] });
  };

  const updateVariant = (variantId: string, updates: { name?: string; questions?: TestQuestion[] }) => {
    updateTest({
      variants: test.variants.map(v => v.id === variantId ? { ...v, ...updates } : v),
    });
  };

  const deleteVariant = (variantId: string) => {
    updateTest({ variants: test.variants.filter(v => v.id !== variantId) });
  };

  const duplicateVariant = (variantId: string) => {
    const variant = test.variants.find(v => v.id === variantId);
    if (!variant) return;
    const newVariant = {
      id: `v${Date.now()}`,
      name: `${variant.name} (копия)`,
      questions: variant.questions.map(q => ({
        ...q,
        id: `q${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        options: q.options.map(o => ({ ...o, id: `o${Date.now()}_${Math.random().toString(36).substr(2, 9)}` })),
      })),
    };
    updateTest({ variants: [...test.variants, newVariant] });
  };

  const getEditingVariantQuestions = () => {
    if (!editingVariantId) return test.questions;
    const variant = test.variants.find(v => v.id === editingVariantId);
    return variant?.questions || [];
  };

  const updateEditingVariantQuestions = (questions: TestQuestion[]) => {
    if (editingVariantId) {
      updateVariant(editingVariantId, { questions });
    } else {
      updateTest({ questions });
    }
  };

  const handleImageUpload = (qId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      updateQuestion(qId, { image: reader.result as string });
    };
    reader.readAsDataURL(file);
  };

  const handleImageDrop = (qId: string, e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      updateQuestion(qId, { image: reader.result as string });
    };
    reader.readAsDataURL(file);
  };

  const insertFormulaSymbol = (qId: string, symbol: string, cursorPos: number | null) => {
    const q = test.questions.find(q => q.id === qId);
    if (!q) return;
    const currentFormula = q.formula || '';
    const newFormula = cursorPos !== null
      ? currentFormula.slice(0, cursorPos) + symbol + currentFormula.slice(cursorPos)
      : currentFormula + symbol;
    updateQuestion(qId, { formula: newFormula });
  };

  const renderFormula = (formula: string) => {
    try {
      return katex.renderToString(formula, { displayMode: false, throwOnError: false });
    } catch {
      return <span className="text-red-500">{formula}</span>;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'single': return <CheckCircle className="w-4 h-4" />;
      case 'multiple': return <List className="w-4 h-4" />;
      case 'text': return <AlignLeft className="w-4 h-4" />;
      default: return null;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'single': return 'Один ответ';
      case 'multiple': return 'Несколько ответов';
      case 'text': return 'Текстовый ответ';
      default: return '';
    }
  };

  return (
    <div className="animate-fadeIn space-y-6">
      {/* ТЕСТОВАЯ ПРОВЕРКА - УДАЛИТЬ ПОСЛЕ */}
      <div className="bg-red-500 text-white p-4 rounded-xl text-center text-xl font-bold">
        ВАРИАНТЫ ТЕСТА ДОЛЖНЫ БЫТЬ ВИДНЫ НИЖЕ!
      </div>
      {/* КОНЕЦ ТЕСТОВОЙ ПРОВЕРКИ */}

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
          {initialTest.title ? 'Редактирование теста' : 'Новый тест'}
        </h2>
        <div className="flex items-center gap-2">
          <button onClick={onCancel}
            className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm font-medium">
            Отмена
          </button>
          <button onClick={() => onSave(test)}
            className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors text-sm font-medium flex items-center gap-2">
            <Save className="w-4 h-4" /> Сохранить
          </button>
        </div>
      </div>

      {/* Test Settings */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm space-y-4">
        <h3 className="font-semibold text-gray-900 dark:text-white">Основные настройки</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Название</label>
            <input type="text" value={test.title} onChange={e => updateTest({ title: e.target.value })}
              placeholder="Введите название теста"
              className="w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Предмет</label>
            <select value={test.subject} onChange={e => updateTest({ subject: e.target.value })}
              className="w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500">
              {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Ограничение по времени (мин)</label>
            <input type="number" value={test.timeLimit || ''} onChange={e => updateTest({ timeLimit: parseInt(e.target.value) || 0 })}
              placeholder="0 = без ограничения"
              min={0}
              className="w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Привязать к уроку</label>
            <select value={test.assignedLessonId || ''} onChange={e => updateTest({ assignedLessonId: e.target.value || undefined })}
              className="w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500">
              <option value="">Не привязан</option>
              {lessons.filter(l => l.subject === test.subject).map(l => (
                <option key={l.id} value={l.id}>{l.subject} — Урок {l.lessonNumber}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Grading Scale */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Шкала оценок</label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {test.gradingScale.map((gs, idx) => (
              <div key={idx} className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-white text-sm ${
                  gs.grade === 5 ? 'bg-emerald-500' : gs.grade === 4 ? 'bg-blue-500' : gs.grade === 3 ? 'bg-yellow-500' : 'bg-red-500'
                }`}>{gs.grade}</span>
                <span className="text-xs text-gray-500 dark:text-gray-400">от</span>
                <input type="number" value={gs.minPercent} onChange={e => updateGradingScale(idx, 'minPercent', parseInt(e.target.value) || 0)}
                  min={0} max={100}
                  className="w-16 px-2 py-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-md text-sm text-center text-gray-900 dark:text-white focus:outline-none" />
                <span className="text-xs text-gray-500 dark:text-gray-400">%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Variants Section - Always Visible */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900 dark:text-white">Варианты теста</h3>
          <button onClick={addVariant}
            className="flex items-center gap-2 px-3 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors text-sm font-medium">
            <Plus className="w-4 h-4" /> Добавить вариант
          </button>
        </div>

        {test.variants.length === 0 ? (
          <div className="p-8 bg-gray-50 dark:bg-gray-900/50 rounded-xl text-center">
            <FileText className="w-10 h-10 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-500 dark:text-gray-400 text-sm">Нет вариантов</p>
            <p className="text-gray-400 dark:text-gray-500 text-xs mt-1">Создайте варианты, чтобы ученики получали разные вопросы</p>
          </div>
        ) : (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-900 dark:text-white">Варианты теста</h3>
            <button onClick={addVariant}
              className="flex items-center gap-2 px-3 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors text-sm font-medium">
              <Plus className="w-4 h-4" /> Добавить вариант
            </button>
          </div>

          {test.variants.length === 0 ? (
            <div className="p-8 bg-gray-50 dark:bg-gray-900/50 rounded-xl text-center">
              <FileText className="w-10 h-10 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500 dark:text-gray-400 text-sm">Нет вариантов</p>
              <p className="text-gray-400 dark:text-gray-500 text-xs mt-1">Создайте хотя бы 2 варианта для распределения по ученикам</p>
            </div>
          ) : (
            <div className="grid gap-3">
              {test.variants.map(variant => {
                const isEditing = editingVariantId === variant.id;
                return (
                  <div key={variant.id} className={`p-4 rounded-xl border-2 transition-all ${
                    isEditing
                      ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${
                          isEditing ? 'bg-amber-500 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                        }`}>
                          {variant.questions.length}
                        </span>
                        <input
                          type="text"
                          value={variant.name}
                          onChange={e => updateVariant(variant.id, { name: e.target.value })}
                          className="font-semibold text-gray-900 dark:text-white bg-transparent border-b-2 border-transparent hover:border-gray-300 focus:border-amber-500 focus:outline-none px-1 py-0.5"
                        />
                        <span className="text-xs text-gray-500 dark:text-gray-400">вопросов</span>
                      </div>
                      <div className="flex items-center gap-1">
                        {!isEditing ? (
                          <button onClick={() => setEditingVariantId(variant.id)}
                            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                            title="Редактировать вопросы варианта">
                            <Edit2 className="w-4 h-4 text-gray-500" />
                          </button>
                        ) : (
                          <button onClick={() => setEditingVariantId(null)}
                            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                            title="Закрыть редактор">
                            <X className="w-4 h-4 text-gray-500" />
                          </button>
                        )}
                        <button onClick={() => duplicateVariant(variant.id)}
                          className="p-2 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                          title="Скопировать вариант">
                          <FileText className="w-4 h-4 text-blue-500" />
                        </button>
                        <button onClick={() => deleteVariant(variant.id)}
                          className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                          title="Удалить вариант">
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {editingVariantId && (
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                Редактируете: <span className="font-semibold">{test.variants.find(v => v.id === editingVariantId)?.name}</span>
              </p>
            </div>
          )}
        </div>
      )}

      {/* Questions */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900 dark:text-white">
            {editingVariantId
              ? `Вопросы варианта "${test.variants.find(v => v.id === editingVariantId)?.name}" (${getEditingVariantQuestions().length})`
              : `Базовые вопросы (${test.questions.length})`
            }
          </h3>
        </div>

        {getEditingVariantQuestions().map((q, idx) => {
          const isExpanded = expandedQ === q.id;
          return (
            <div key={q.id} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm animate-fadeIn">
              {/* Question Header */}
              <div className="flex items-center gap-3 p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors"
                onClick={() => setExpandedQ(isExpanded ? null : q.id)}>
                <span className="text-sm font-bold text-gray-400 dark:text-gray-500 w-6">{idx + 1}</span>
                <div className="flex items-center gap-1.5 px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded-md">
                  {getTypeIcon(q.type)}
                  <span className="text-xs font-medium text-gray-600 dark:text-gray-400">{getTypeLabel(q.type)}</span>
                </div>
                <span className="flex-1 text-sm text-gray-700 dark:text-gray-300 truncate">
                  {q.text || 'Без текста'}
                </span>
                <span className="text-xs text-gray-400 dark:text-gray-500">{q.points} б.</span>
                <button onClick={e => { e.stopPropagation(); deleteQuestion(q.id); }}
                  className="p-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20"><Trash2 className="w-4 h-4 text-red-400" /></button>
                {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
              </div>

              {/* Expanded Content */}
              {isExpanded && (
                <div className="border-t border-gray-200 dark:border-gray-700 p-4 space-y-4 animate-slideDown">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Текст вопроса</label>
                    <textarea value={q.text} onChange={e => updateQuestion(q.id, { text: e.target.value })}
                      rows={2} placeholder="Введите текст вопроса..."
                      className="w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none" />
                  </div>

                  {/* Formula Editor */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Формула (LaTeX)</label>
                    <div className="space-y-3">
                      {/* Quick symbols toolbar */}
                      <div className="flex flex-wrap gap-1.5 p-2 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-700">
                        <button onClick={() => insertFormulaSymbol(q.id, '\\frac{a}{b}', null)} title="Дробь" className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded text-gray-600 dark:text-gray-400">
                          <Divide className="w-4 h-4" />
                        </button>
                        <button onClick={() => insertFormulaSymbol(q.id, '\\sqrt{x}', null)} title="Корень" className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded text-gray-600 dark:text-gray-400">
                          <SquareRoot className="w-4 h-4" />
                        </button>
                        <button onClick={() => insertFormulaSymbol(q.id, 'x^{2}', null)} title="Степень" className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded text-gray-600 dark:text-gray-400">
                          <Superscript className="w-4 h-4" />
                        </button>
                        <button onClick={() => insertFormulaSymbol(q.id, 'x_{n}', null)} title="Индекс" className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded text-gray-600 dark:text-gray-400">
                          <Subscript className="w-4 h-4" />
                        </button>
                        <button onClick={() => insertFormulaSymbol(q.id, '\\sum', null)} title="Сумма" className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded text-gray-600 dark:text-gray-400">
                          <Sigma className="w-4 h-4" />
                        </button>
                        <button onClick={() => insertFormulaSymbol(q.id, '\\pi', null)} title="Пи" className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded text-gray-600 dark:text-gray-400">
                          <Pi className="w-4 h-4" />
                        </button>
                        <button onClick={() => insertFormulaSymbol(q.id, '\\infty', null)} title="Бесконечность" className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded text-gray-600 dark:text-gray-400 font-serif">∞</button>
                        <button onClick={() => insertFormulaSymbol(q.id, '\\alpha', null)} title="Альфа" className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded text-gray-600 dark:text-gray-400 font-serif">α</button>
                        <button onClick={() => insertFormulaSymbol(q.id, '\\beta', null)} title="Бета" className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded text-gray-600 dark:text-gray-400 font-serif">β</button>
                        <button onClick={() => insertFormulaSymbol(q.id, '\\gamma', null)} title="Гамма" className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded text-gray-600 dark:text-gray-400 font-serif">γ</button>
                        <button onClick={() => insertFormulaSymbol(q.id, '\\delta', null)} title="Дельта" className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded text-gray-600 dark:text-gray-400 font-serif">δ</button>
                        <button onClick={() => insertFormulaSymbol(q.id, '\\theta', null)} title="Тета" className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded text-gray-600 dark:text-gray-400 font-serif">θ</button>
                        <button onClick={() => insertFormulaSymbol(q.id, '\\leq', null)} title="Меньше или равно" className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded text-gray-600 dark:text-gray-400">≤</button>
                        <button onClick={() => insertFormulaSymbol(q.id, '\\geq', null)} title="Больше или равно" className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded text-gray-600 dark:text-gray-400">≥</button>
                        <button onClick={() => insertFormulaSymbol(q.id, '\\neq', null)} title="Не равно" className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded text-gray-600 dark:text-gray-400">≠</button>
                        <button onClick={() => insertFormulaSymbol(q.id, '\\pm', null)} title="Плюс-минус" className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded text-gray-600 dark:text-gray-400">±</button>
                        <button onClick={() => insertFormulaSymbol(q.id, '\\int', null)} title="Интеграл" className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded text-gray-600 dark:text-gray-400 font-serif">∫</button>
                      </div>

                      {/* Formula input */}
                      <input type="text" value={q.formula || ''} onChange={e => updateQuestion(q.id, { formula: e.target.value })}
                        placeholder="Например: x^2 + 2x + 1 = 0 или \frac{-b \pm \sqrt{b^2-4ac}}{2a}"
                        className="w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono text-sm" />

                      {/* Live preview */}
                      {q.formula && (
                        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                          <div className="text-xs text-blue-600 dark:text-blue-400 mb-2 font-medium">Предпросмотр:</div>
                          <div className="text-lg text-gray-800 dark:text-gray-200" dangerouslySetInnerHTML={{ __html: renderFormula(q.formula) }} />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Image Upload with Drag & Drop */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Изображение</label>
                    <div
                      className={`relative border-2 border-dashed rounded-xl p-6 text-center transition-all ${
                        q.image
                          ? 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50'
                          : 'border-gray-300 dark:border-gray-600 hover:border-amber-400 dark:hover:border-amber-500 hover:bg-amber-50/50 dark:hover:bg-amber-900/10'
                      }`}
                      onDragOver={(e) => e.preventDefault()}
                      onDragLeave={(e) => e.preventDefault()}
                      onDrop={(e) => handleImageDrop(q.id, e)}
                    >
                      {q.image ? (
                        <div className="space-y-3">
                          <img src={q.image} alt="Question" className="max-h-48 mx-auto rounded-lg border border-gray-200 dark:border-gray-700" />
                          <div className="flex items-center justify-center gap-2">
                            <label className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors cursor-pointer text-xs">
                              <Upload className="w-3.5 h-3.5" /> Заменить
                              <input type="file" accept="image/*" onChange={e => handleImageUpload(q.id, e)} className="hidden" />
                            </label>
                            <button onClick={() => updateQuestion(q.id, { image: undefined })}
                              className="flex items-center gap-1.5 px-3 py-1.5 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors text-xs">
                              <Trash2 className="w-3.5 h-3.5" /> Удалить
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="w-12 h-12 mx-auto rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                            <Image className="w-6 h-6 text-gray-400" />
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            Перетащите изображение сюда или{' '}
                            <label className="text-amber-600 dark:text-amber-400 hover:underline cursor-pointer">
                              выберите файл
                              <input type="file" accept="image/*" onChange={e => handleImageUpload(q.id, e)} className="hidden" />
                            </label>
                          </div>
                          <p className="text-xs text-gray-400 dark:text-gray-500">PNG, JPG, GIF до 5MB</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Points */}
                  <div className="w-32">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Баллы</label>
                    <input type="number" value={q.points} onChange={e => updateQuestion(q.id, { points: parseInt(e.target.value) || 1 })}
                      min={1}
                      className="w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500" />
                  </div>

                  {/* Options for single/multiple */}
                  {(q.type === 'single' || q.type === 'multiple') && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Варианты ответа {q.type === 'single' ? '(выберите правильный)' : '(отметьте правильные)'}
                      </label>
                      <div className="space-y-2">
                        {q.options.map((opt, oi) => (
                          <div key={opt.id} className="flex items-center gap-2">
                            <input
                              type={q.type === 'single' ? 'radio' : 'checkbox'}
                              checked={opt.correct}
                              onChange={e => updateOption(q.id, opt.id, { correct: e.target.checked })}
                              name={`q-${q.id}`}
                              className="w-4 h-4 text-amber-600 focus:ring-amber-500"
                            />
                            <input type="text" value={opt.text} onChange={e => updateOption(q.id, opt.id, { text: e.target.value })}
                              placeholder={`Вариант ${oi + 1}`}
                              className="flex-1 px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500" />
                            <button onClick={() => deleteOption(q.id, opt.id)}
                              className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20">
                              <X className="w-4 h-4 text-red-400" />
                            </button>
                          </div>
                        ))}
                        <button onClick={() => addOption(q.id)}
                          className="flex items-center gap-1 text-sm text-amber-600 dark:text-amber-400 hover:underline mt-1">
                          <Plus className="w-3.5 h-3.5" /> Добавить вариант
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Correct answer for text */}
                  {q.type === 'text' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Правильный ответ</label>
                      <input type="text" value={q.correctAnswer || ''} onChange={e => updateQuestion(q.id, { correctAnswer: e.target.value })}
                        placeholder="Введите правильный ответ"
                        className="w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500" />
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {/* Add Question Buttons */}
        <div className="flex flex-wrap gap-3">
          <button onClick={() => addQuestion('single')}
            className="flex items-center gap-2 px-4 py-3 bg-white dark:bg-gray-800 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl text-gray-600 dark:text-gray-400 hover:border-amber-400 hover:text-amber-600 dark:hover:border-amber-500 dark:hover:text-amber-400 transition-all text-sm font-medium">
            <CheckCircle className="w-4 h-4" /> Один ответ
          </button>
          <button onClick={() => addQuestion('multiple')}
            className="flex items-center gap-2 px-4 py-3 bg-white dark:bg-gray-800 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl text-gray-600 dark:text-gray-400 hover:border-amber-400 hover:text-amber-600 dark:hover:border-amber-500 dark:hover:text-amber-400 transition-all text-sm font-medium">
            <List className="w-4 h-4" /> Несколько ответов
          </button>
          <button onClick={() => addQuestion('text')}
            className="flex items-center gap-2 px-4 py-3 bg-white dark:bg-gray-800 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl text-gray-600 dark:text-gray-400 hover:border-amber-400 hover:text-amber-600 dark:hover:border-amber-500 dark:hover:text-amber-400 transition-all text-sm font-medium">
            <Type className="w-4 h-4" /> Текстовый ответ
          </button>
        </div>
      </div>
    </div>
  );
};
