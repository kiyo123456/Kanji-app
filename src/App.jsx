import React, { useState, useEffect } from 'react';
import { Settings, Copy, Plus, Trash2, ChevronRight, Share2, MoreHorizontal, GripVertical, Check } from 'lucide-react';

// Notion風の汎用コンポーネント
const NotionButton = ({ children, onClick, variant = 'primary', className = '', disabled = false }) => {
  const baseStyle = "px-3 py-1.5 rounded text-sm font-medium transition-colors flex items-center justify-center gap-2";
  const variants = {
    primary: "bg-[#2383e2] text-white hover:bg-[#1a6fc0] shadow-sm", // Notion Blue
    secondary: "bg-white border border-[#d9d9d9] text-[#37352f] hover:bg-[#efefef]",
    ghost: "text-[#6b6b6b] hover:bg-[#efefef] hover:text-[#37352f]",
    danger: "text-[#eb5757] hover:bg-[#fbd4d4] hover:text-[#eb5757]",
  };

  return (
    <button 
      onClick={onClick} 
      disabled={disabled}
      className={`${baseStyle} ${variants[variant]} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
    >
      {children}
    </button>
  );
};

const NotionCallout = ({ icon, children, color = 'bg-[#f1f1ef]' }) => (
  <div className={`p-4 rounded-md flex gap-3 ${color} my-4`}>
    <div className="text-xl select-none">{icon}</div>
    <div className="text-[#37352f] text-sm leading-6 flex-1">{children}</div>
  </div>
);

const NotionSelect = ({ value, onChange, options }) => (
  <select 
    value={value} 
    onChange={onChange}
    className="appearance-none bg-transparent hover:bg-[#efefef] px-2 py-1 rounded cursor-pointer text-[#37352f] focus:outline-none focus:ring-1 focus:ring-[#2383e2]"
  >
    {options.map(opt => (
      <option key={opt.value} value={opt.value}>{opt.label}</option>
    ))}
  </select>
);

// --- コンポーネント: スマート割り勘電卓 ---
const BillSplitter = () => {
  const [totalAmount, setTotalAmount] = useState('');
  const [groups, setGroups] = useState([
    { id: 1, name: '上司・役員', count: 1, ratio: 1.5 },
    { id: 2, name: '一般社員', count: 3, ratio: 1.0 },
    { id: 3, name: '飲まない人', count: 0, ratio: 0.5 },
  ]);
  const [rounding, setRounding] = useState(100);
  const [result, setResult] = useState(null);

  const calculate = () => {
    const total = parseInt(totalAmount);
    if (isNaN(total) || total <= 0) return;

    let totalWeight = 0;
    groups.forEach(g => totalWeight += g.count * g.ratio);

    if (totalWeight === 0) return;

    const baseAmount = total / totalWeight;

    let calculatedGroups = groups.map(g => {
      let rawAmount = baseAmount * g.ratio;
      let roundedAmount = Math.ceil(rawAmount / rounding) * rounding;
      return { ...g, payment: roundedAmount };
    });

    let collectedTotal = 0;
    calculatedGroups.forEach(g => collectedTotal += g.payment * g.count);
    const surplus = collectedTotal - total;

    setResult({ groups: calculatedGroups, collectedTotal, surplus });
  };

  const updateGroup = (id, field, value) => {
    setGroups(groups.map(g => g.id === id ? { ...g, [field]: value } : g));
  };

  const copyToClipboard = () => {
    if (!result) return;
    let text = `会計: ${parseInt(totalAmount).toLocaleString()}円\n\n`;
    result.groups.forEach(g => {
      if (g.count > 0) text += `${g.name}: ${g.payment.toLocaleString()}円 (${g.count}名)\n`;
    });
    text += `\n集金計: ${result.collectedTotal.toLocaleString()}円\n`;
    
    const textArea = document.createElement("textarea");
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
    alert('コピーしました');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      
      {/* 金額入力セクション */}
      <div className="group">
        <label className="text-xs font-bold text-[#9b9a97] uppercase tracking-wider mb-1 block">
          合計金額
        </label>
        <div className="flex items-center border-b border-[#e0e0e0] focus-within:border-[#2383e2] transition-colors">
          <span className="text-[#37352f] text-lg mr-2">¥</span>
          <input
            type="number"
            value={totalAmount}
            onChange={(e) => setTotalAmount(e.target.value)}
            placeholder="0"
            className="w-full text-3xl font-bold py-2 text-[#37352f] placeholder-[#d9d9d9] focus:outline-none bg-transparent"
          />
        </div>
      </div>

      {/* グループ設定 */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-bold text-[#9b9a97] uppercase tracking-wider">
            参加グループ
          </label>
          <div className="text-xs text-[#9b9a97] flex items-center gap-1">
            端数処理: 
            <select 
              value={rounding}
              onChange={(e) => setRounding(parseInt(e.target.value))}
              className="bg-transparent text-[#37352f] border-none focus:ring-0 cursor-pointer hover:bg-[#efefef] rounded px-1"
            >
              <option value="100">100円</option>
              <option value="500">500円</option>
              <option value="1000">1000円</option>
            </select>
          </div>
        </div>

        <div className="border-t border-[#e0e0e0] divide-y divide-[#e0e0e0]">
          {groups.map((group) => (
            <div key={group.id} className="py-3 flex items-center justify-between group hover:bg-[#f7f7f5] -mx-2 px-2 rounded transition-colors">
              <div className="flex-1 min-w-0 mr-4">
                <input
                  type="text"
                  value={group.name}
                  onChange={(e) => updateGroup(group.id, 'name', e.target.value)}
                  className="block w-full text-[#37352f] font-medium bg-transparent focus:outline-none focus:bg-[#efefef] rounded px-1 -ml-1 mb-1"
                />
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-1.5 py-0.5 rounded ${
                    group.ratio > 1.0 ? 'bg-[#ffefdb] text-[#cf5b16]' : 
                    group.ratio < 1.0 ? 'bg-[#e3f2fd] text-[#1976d2]' : 
                    'bg-[#f1f1ef] text-[#6b6b6b]'
                  }`}>
                    {group.ratio === 1.0 ? '標準' : `x${group.ratio}`}
                  </span>
                  <select 
                    value={group.ratio} 
                    onChange={(e) => updateGroup(group.id, 'ratio', parseFloat(e.target.value))}
                    className="text-xs text-[#9b9a97] bg-transparent hover:text-[#37352f] cursor-pointer"
                  >
                    <option value="2.0">すごく多め (2.0)</option>
                    <option value="1.5">多め (1.5)</option>
                    <option value="1.2">少し多め (1.2)</option>
                    <option value="1.0">普通 (1.0)</option>
                    <option value="0.8">少し少なめ (0.8)</option>
                    <option value="0.5">半分 (0.5)</option>
                    <option value="0">0円</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-1">
                 <button 
                  onClick={() => updateGroup(group.id, 'count', Math.max(0, group.count - 1))}
                  className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#e0e0e0] text-[#37352f]"
                >-</button>
                <span className="w-8 text-center text-[#37352f] font-mono">{group.count}</span>
                <button 
                  onClick={() => updateGroup(group.id, 'count', group.count + 1)}
                  className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#e0e0e0] text-[#37352f]"
                >+</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <NotionButton onClick={calculate} className="w-full justify-center">
        計算する
      </NotionButton>

      {result && (
        <div className="mt-8 border-t-2 border-[#f1f1ef] pt-6">
          <h3 className="text-lg font-bold text-[#37352f] mb-4 flex items-center gap-2">
            📊 計算結果
          </h3>
          
          <div className="grid gap-3 mb-6">
            {result.groups.map(g => g.count > 0 && (
              <div key={g.id} className="flex justify-between items-center p-3 rounded bg-[#f7f7f5]">
                <span className="text-[#37352f] font-medium">{g.name}</span>
                <span className="text-[#37352f] font-bold">{g.payment.toLocaleString()} 円</span>
              </div>
            ))}
          </div>

          <NotionCallout icon="💡" color="bg-[#e3f2fd]">
            <div className="flex justify-between items-center w-full text-[#0d3663]">
              <span>集金合計: <strong>{result.collectedTotal.toLocaleString()}</strong> 円</span>
              {result.surplus > 0 && <span>(余り +{result.surplus.toLocaleString()})</span>}
            </div>
          </NotionCallout>

          <NotionButton variant="secondary" onClick={copyToClipboard} className="w-full justify-center mt-4">
            <Copy size={16} /> 結果をコピー
          </NotionButton>
        </div>
      )}
    </div>
  );
};

// --- コンポーネント: ToDoリスト (Notion風) ---
const TodoList = () => {
  const [todos, setTodos] = useState([
    { id: 1, text: '日程の候補を3つ決める', completed: true, category: '1ヶ月前' },
    { id: 2, text: '上司に日程の打診', completed: true, category: '1ヶ月前' },
    { id: 3, text: 'お店の予約', completed: false, category: '2週間前' },
    { id: 4, text: '参加者への案内メール送信', completed: false, category: '2週間前' },
    { id: 5, text: '最終人数の確定', completed: false, category: '3日前' },
    { id: 6, text: 'つり銭準備（千円札×10枚）', completed: false, category: '前日' },
    { id: 7, text: '二次会の候補店ピックアップ', completed: false, category: '当日' },
  ]);

  const toggleTodo = (id) => {
    setTodos(todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const categories = ['1ヶ月前', '2週間前', '3日前', '前日', '当日'];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {categories.map(cat => {
        const catTodos = todos.filter(t => t.category === cat);
        if (catTodos.length === 0) return null;

        return (
          <div key={cat}>
            <div className="flex items-center gap-2 mb-2 group cursor-pointer">
               <ChevronRight size={16} className="text-[#9b9a97] group-hover:bg-[#efefef] rounded transition-colors" />
               <h3 className="text-sm font-bold text-[#37352f]">{cat}</h3>
               <span className="text-xs text-[#9b9a97] px-1.5 py-0.5 rounded-full bg-[#f1f1ef]">{catTodos.length}</span>
            </div>
            <div className="pl-6 space-y-1">
              {catTodos.map(todo => (
                <div 
                  key={todo.id} 
                  className="group flex items-start gap-2 py-1 hover:bg-[#efefef] -mx-2 px-2 rounded cursor-pointer transition-colors"
                  onClick={() => toggleTodo(todo.id)}
                >
                  <div className={`mt-1 flex-shrink-0 w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                    todo.completed 
                      ? 'bg-[#2383e2] border-[#2383e2]' 
                      : 'border-[#37352f] hover:bg-[#d0d0d0]'
                  }`}>
                    {todo.completed && <Check size={10} className="text-white" strokeWidth={3} />}
                  </div>
                  <span className={`text-sm leading-6 ${todo.completed ? 'text-[#9b9a97] line-through' : 'text-[#37352f]'}`}>
                    {todo.text}
                  </span>
                </div>
              ))}
              <div className="flex items-center gap-2 py-1 -mx-2 px-2 text-[#9b9a97] hover:text-[#37352f] cursor-pointer group">
                <Plus size={16} />
                <span className="text-sm">新規タスク</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// --- コンポーネント: 盛り上げツール ---
const PartyGames = () => {
  const [topic, setTopic] = useState('「回す」を押してください');
  const [isSpinning, setIsSpinning] = useState(false);
  const [history, setHistory] = useState([]);

  const topics = [
    "今年一番高かった買い物は？ 💸",
    "実は私、〇〇オタクなんです 🤓",
    "子供の頃の将来の夢 🎈",
    "今までで一番良かった旅行先 ✈️",
    "最近ハマっているコンビニスイーツ 🍰",
    "透明人間になったら何する？ 👻",
    "人生で一番緊張した瞬間 💓",
    "1億円当たったらどうする？ 💰",
    "スマホの待ち受け画面なに？ 📱",
    "好きな味噌汁の具は？ 🍲"
  ];

  const spin = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    let counter = 0;
    const interval = setInterval(() => {
      const newTopic = topics[Math.floor(Math.random() * topics.length)];
      setTopic(newTopic);
      counter++;
      if (counter > 15) {
        clearInterval(interval);
        setIsSpinning(false);
        setHistory(prev => [newTopic, ...prev].slice(0, 3));
      }
    }, 80);
  };

  return (
    <div className="animate-in fade-in duration-500">
      <NotionCallout icon="🎲" color="bg-[#fdf5f2]">
        会話に困った時や、自己紹介タイムに使えるルーレットです。
      </NotionCallout>

      <div className="my-8 text-center p-8 border border-[#e0e0e0] rounded-lg bg-white relative overflow-hidden group hover:shadow-sm transition-shadow">
         <div className="absolute top-0 left-0 w-full h-1 bg-[#2383e2]"></div>
         <p className="text-xl md:text-2xl font-bold text-[#37352f] leading-relaxed min-h-[4rem] flex items-center justify-center">
          {topic}
        </p>
      </div>

      <div className="flex justify-center mb-10">
        <NotionButton onClick={spin} disabled={isSpinning} className="px-8 py-3 text-base">
          {isSpinning ? '抽選中...' : '話題を回す 🔄'}
        </NotionButton>
      </div>

      {history.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-[#9b9a97] uppercase tracking-wider mb-2">履歴</h4>
          {history.map((h, i) => (
            <div key={i} className="text-sm text-[#9b9a97] border-l-2 border-[#e0e0e0] pl-3 py-1">
              {h}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// --- メインアプリ ---
const App = () => {
  const [activeTab, setActiveTab] = useState('calc');

  const menuItems = [
    { id: 'calc', icon: '💰', label: '割り勘計算' },
    { id: 'todo', icon: '✅', label: 'やることリスト' },
    { id: 'game', icon: '🎉', label: '盛り上げ' },
  ];

  return (
    <div className="min-h-screen bg-white text-[#37352f] font-sans pb-24 selection:bg-[#cce9ff]">
      {/* Notion-like Cover & Header */}
      <div className="h-32 bg-[#f7f7f5] w-full relative group">
        <div className="absolute bottom-2 right-4 text-xs text-[#9b9a97] opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer hover:bg-[#efefef] px-2 py-1 rounded">
          カバーを変更
        </div>
      </div>
      
      <main className="max-w-2xl mx-auto px-6 md:px-12 -mt-10 relative">
        {/* Page Icon */}
        <div className="text-7xl mb-4 select-none cursor-pointer hover:opacity-80 transition-opacity w-fit">
          🍻
        </div>

        {/* Title */}
        <h1 className="text-4xl font-bold text-[#37352f] mb-8 pb-4 border-b border-[#e0e0e0] flex items-center justify-between group">
          <span>幹事の味方</span>
          <div className="opacity-0 group-hover:opacity-100 flex gap-1 text-[#9b9a97]">
            <Settings size={18} className="cursor-pointer hover:text-[#37352f] hover:bg-[#efefef] p-1 box-content rounded" />
            <MoreHorizontal size={18} className="cursor-pointer hover:text-[#37352f] hover:bg-[#efefef] p-1 box-content rounded" />
          </div>
        </h1>

        {/* View Switcher (Tabs as inline Notion links/buttons) */}
        <div className="flex gap-1 mb-8 overflow-x-auto pb-2 scrollbar-hide">
          {menuItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`whitespace-nowrap px-3 py-1 rounded text-sm transition-colors flex items-center gap-2 ${
                activeTab === item.id 
                  ? 'bg-[#efefef] text-[#37352f] font-medium' 
                  : 'text-[#6b6b6b] hover:bg-[#f7f7f5]'
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="min-h-[400px]">
          {activeTab === 'calc' && <BillSplitter />}
          {activeTab === 'todo' && <TodoList />}
          {activeTab === 'game' && <PartyGames />}
        </div>

        {/* Footer info */}
        <div className="mt-20 pt-8 border-t border-[#e0e0e0] text-xs text-[#9b9a97] flex justify-between">
           <span>Updated today</span>
           <span className="cursor-pointer hover:underline">Support</span>
        </div>
      </main>

      {/* Mobile Bottom Navigation (Only visible on small screens) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur border-t border-[#e0e0e0] z-20 pb-safe">
        <div className="flex justify-around items-center h-14">
          {menuItems.map(item => (
            <button 
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center w-full h-full transition-colors ${
                activeTab === item.id ? 'text-[#37352f]' : 'text-[#acaba9]'
              }`}
            >
              <span className="text-lg mb-0.5">{item.icon}</span>
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          ))}
        </div>
      </nav>
      <style>{`
        .pb-safe { padding-bottom: env(safe-area-inset-bottom); }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        body { background-color: white; }
      `}</style>
    </div>
  );
};

export default App;
