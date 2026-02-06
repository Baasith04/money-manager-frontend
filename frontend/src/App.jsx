import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Filter, Edit, Ban, Wallet, TrendingUp, TrendingDown, Calendar, Search } from 'lucide-react';

const API_URL = "https://money-manager-backend-oofv.onrender.com/transactions";

export default function App() {
  const [transactions, setTransactions] = useState([]);
  const [showModal, setShowModal] = useState(false);
  
  // --- FIX 1: ADD THIS MISSING STATE VARIABLE ---
  const [editingId, setEditingId] = useState(null); 

  const [timeFilter, setTimeFilter] = useState('All'); 
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [filter, setFilter] = useState({ division: 'All', category: 'All' });
  
  const [formData, setFormData] = useState({
    type: 'expense',
    amount: '',
    description: '',
    category: 'Food',
    division: 'Personal',
    account: 'Cash'
  });

  useEffect(() => { fetchTransactions(); }, []);

  const fetchTransactions = async () => {
    try {
      const res = await axios.get(API_URL);
      setTransactions(res.data);
    } catch (err) { console.error("Error fetching data", err); }
  };

  const handleEdit = (transaction) => {
    setEditingId(transaction._id); 
    setFormData({
      type: transaction.type,
      amount: transaction.amount,
      description: transaction.description,
      category: transaction.category,
      division: transaction.division,
      account: transaction.account
    });
    setShowModal(true); 
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // --- FIX 2: HANDLE BOTH EDIT AND ADD ---
      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, formData);
      } else {
        await axios.post(API_URL, formData);
      }
      
      setShowModal(false);
      fetchTransactions();
      
      // Reset Form
      setEditingId(null);
      setFormData({ 
        type: 'expense',
        amount: '', 
        description: '', 
        category: 'Food',
        division: 'Personal',
        account: 'Cash' 
      }); 
    } catch (err) { alert("Error saving transaction"); }
  };

  const isEditable = (dateString) => {
    const created = new Date(dateString);
    const now = new Date();
    return (now - created) / (1000 * 60 * 60) < 12;
  };

  const filteredData = transactions.filter(t => {
    const tDate = new Date(t.date);
    const now = new Date();
    
    const matchDiv = filter.division === 'All' || t.division === filter.division;
    const matchCat = filter.category === 'All' || t.category === filter.category;

    let matchTime = true;
    if (timeFilter === 'Week') {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(now.getDate() - 7);
      matchTime = tDate >= oneWeekAgo;
    } else if (timeFilter === 'Month') {
      const oneMonthAgo = new Date();
      oneMonthAgo.setMonth(now.getMonth() - 1);
      matchTime = tDate >= oneMonthAgo;
    } else if (timeFilter === 'Year') {
      const oneYearAgo = new Date();
      oneYearAgo.setFullYear(now.getFullYear() - 1);
      matchTime = tDate >= oneYearAgo;
    } else if (timeFilter === 'Custom' && dateRange.start && dateRange.end) {
      const start = new Date(dateRange.start);
      const end = new Date(dateRange.end);
      end.setHours(23, 59, 59);
      matchTime = tDate >= start && tDate <= end;
    }

    return matchDiv && matchCat && matchTime;
  });

  const income = filteredData.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const expense = filteredData.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);

  return (
    <div className="min-h-screen w-full flex justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-gray-100 font-sans p-4 sm:p-8">
      <div className="w-full max-w-6xl">
        
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <div className="text-center md:text-left">
            <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">
              Money Manager
            </h1>
            <p className="text-slate-400 mt-1">Track your finances with precision</p>
          </div>
          <button 
            onClick={() => {
                setEditingId(null);
                setFormData({ type: 'expense', amount: '', description: '', category: 'Food', division: 'Personal', account: 'Cash' });
                setShowModal(true);
            }}
            className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-full flex items-center gap-2 shadow-lg shadow-blue-500/30 transition-all transform hover:scale-105 font-semibold"
          >
            <Plus size={20} /> Add Transaction
          </button>
        </div>

        {/* SUMMARY CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* ... (Summary Cards code remains the same) ... */}
           <div className="bg-slate-800/50 backdrop-blur-md p-6 rounded-2xl border border-slate-700 shadow-xl flex items-center gap-4">
            <div className="p-3 bg-emerald-500/20 rounded-full text-emerald-400"><TrendingUp size={28} /></div>
            <div>
              <p className="text-slate-400 text-sm font-medium">Total Income</p>
              <h2 className="text-3xl font-bold text-emerald-400">+₹{income}</h2>
            </div>
          </div>
          <div className="bg-slate-800/50 backdrop-blur-md p-6 rounded-2xl border border-slate-700 shadow-xl flex items-center gap-4">
            <div className="p-3 bg-red-500/20 rounded-full text-red-400"><TrendingDown size={28} /></div>
            <div>
              <p className="text-slate-400 text-sm font-medium">Total Expenses</p>
              <h2 className="text-3xl font-bold text-red-400">-₹{expense}</h2>
            </div>
          </div>
          <div className="bg-slate-800/50 backdrop-blur-md p-6 rounded-2xl border border-slate-700 shadow-xl flex items-center gap-4">
            <div className="p-3 bg-blue-500/20 rounded-full text-blue-400"><Wallet size={28} /></div>
            <div>
              <p className="text-slate-400 text-sm font-medium">Current Balance</p>
              <h2 className="text-3xl font-bold text-white">₹{income - expense}</h2>
            </div>
          </div>
        </div>

        {/* TOOLBAR & FILTERS */}
        <div className="bg-slate-800/40 backdrop-blur-md border border-slate-700 rounded-3xl overflow-hidden shadow-2xl mb-8">
          <div className="p-6 flex flex-wrap gap-4 items-center bg-slate-800/50">
            {/* ... (Filter code remains the same) ... */}
            <div className="flex items-center gap-2 text-slate-400 border-r border-slate-600 pr-4 mr-2">
              <Filter size={18} />
              <span className="text-sm font-bold uppercase">Filters</span>
            </div>
            
            <select className="bg-slate-700 text-white border border-slate-600 text-sm rounded-lg px-3 py-2 outline-none"
              onChange={e => setFilter({...filter, division: e.target.value})}>
              <option value="All">All Divisions</option>
              <option value="Office">Office</option>
              <option value="Personal">Personal</option>
            </select>

            <select className="bg-slate-700 text-white border border-slate-600 text-sm rounded-lg px-3 py-2 outline-none"
              onChange={e => setFilter({...filter, category: e.target.value})}>
              <option value="All">All Categories</option>
              <option value="Food">Food</option>
              <option value="Fuel">Fuel</option>
              <option value="Movie">Movie</option>
              <option value="Loan">Loan</option>
              <option value="Medical">Medical</option>
              <option value="Salary">Salary</option>
            </select>

            <div className="flex items-center gap-2 text-slate-400 border-l border-slate-600 pl-4 ml-auto">
              <Calendar size={18} />
              <span className="text-sm font-bold uppercase hidden sm:block">Period</span>
            </div>
            
            <select className="bg-slate-700 text-white border border-slate-600 text-sm rounded-lg px-3 py-2 outline-none"
              value={timeFilter} onChange={e => setTimeFilter(e.target.value)}>
              <option value="All">All Time</option>
              <option value="Week">Weekly</option>
              <option value="Month">Monthly</option>
              <option value="Year">Yearly</option>
              <option value="Custom">Custom Range</option>
            </select>

            {timeFilter === 'Custom' && (
              <div className="flex gap-2 animate-fade-in">
                <input type="date" className="bg-slate-700 text-white border border-slate-600 text-xs rounded-lg px-2 py-2 outline-none"
                  onChange={e => setDateRange({...dateRange, start: e.target.value})} />
                <span className="text-slate-400 self-center">-</span>
                <input type="date" className="bg-slate-700 text-white border border-slate-600 text-xs rounded-lg px-2 py-2 outline-none"
                  onChange={e => setDateRange({...dateRange, end: e.target.value})} />
              </div>
            )}
          </div>

          {/* TABLE */}
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-900/50 text-slate-400 uppercase text-xs font-semibold tracking-wider">
                <tr>
                  <th className="p-5">Date</th>
                  <th className="p-5">Description</th>
                  <th className="p-5">Category</th>
                  <th className="p-5">Account</th>
                  <th className="p-5">Division</th>
                  <th className="p-5">Amount</th>
                  <th className="p-5 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {filteredData.map(t => (
                  <tr key={t._id} className="hover:bg-slate-700/30 transition duration-200">
                    <td className="p-5 text-slate-400 text-sm whitespace-nowrap">{new Date(t.date).toLocaleDateString()}</td>
                    <td className="p-5 font-medium text-white">{t.description}</td>
                    <td className="p-5"><span className="px-3 py-1 bg-slate-700 text-slate-300 rounded-full text-xs font-medium border border-slate-600">{t.category}</span></td>
                    <td className="p-5 text-slate-300 text-sm">{t.account}</td>
                    <td className="p-5">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${t.division === 'Office' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' : 'bg-orange-500/20 text-orange-300 border border-orange-500/30'}`}>
                        {t.division}
                      </span>
                    </td>
                    <td className={`p-5 font-bold text-base ${t.type === 'income' ? 'text-emerald-400' : 'text-red-400'}`}>
                      {t.type === 'income' ? '+' : '-'}₹{t.amount}
                    </td>
                    <td className="p-5 text-center">
                      {isEditable(t.createdAt) ? (
                        // --- FIX 3: ADDED ONCLICK HERE ---
                        <button onClick={() => handleEdit(t)} className="text-blue-400 hover:text-blue-300 transition bg-blue-500/10 p-2 rounded-lg">
                          <Edit size={16} />
                        </button>
                      ) : (
                        <button className="text-slate-600 cursor-not-allowed bg-slate-800 p-2 rounded-lg"><Ban size={16} /></button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredData.length === 0 && (
              <div className="p-12 text-center text-slate-500 flex flex-col items-center">
                <div className="bg-slate-800 p-4 rounded-full mb-3"><Search size={32} /></div>
                <p>No transactions found for this filter.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl transform transition-all scale-100">
            <div className="flex">
              <button className={`flex-1 py-4 font-bold text-sm tracking-wide transition-colors ${formData.type === 'income' ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-slate-500 hover:bg-slate-800'}`} onClick={() => setFormData({...formData, type: 'income'})}>INCOME</button>
              <button className={`flex-1 py-4 font-bold text-sm tracking-wide transition-colors ${formData.type === 'expense' ? 'bg-red-600 text-white' : 'bg-slate-900 text-slate-500 hover:bg-slate-800'}`} onClick={() => setFormData({...formData, type: 'expense'})}>EXPENSE</button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Description</label>
                <input type="text" className="w-full bg-slate-900 border border-slate-700 text-white p-3 rounded-lg focus:ring-2 ring-blue-500 outline-none transition" required 
                  value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Amount</label>
                  <input type="number" className="w-full bg-slate-900 border border-slate-700 text-white p-3 rounded-lg focus:ring-2 ring-blue-500 outline-none transition" required 
                    value={formData.amount} onChange={e => setFormData({...formData, amount: Number(e.target.value)})} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Account</label>
                  <select className="w-full bg-slate-900 border border-slate-700 text-white p-3 rounded-lg focus:ring-2 ring-blue-500 outline-none transition" 
                    value={formData.account} onChange={e => setFormData({...formData, account: e.target.value})}>
                    <option value="Cash">Cash</option>
                    <option value="Bank">Bank</option>
                    <option value="UPI">UPI</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Category</label>
                  <select value={formData.category} className="w-full bg-slate-900 border border-slate-700 text-white p-3 rounded-lg focus:ring-2 ring-blue-500 outline-none transition" 
                    onChange={e => setFormData({...formData, category: e.target.value})}>
                    <option>Food</option>
                    <option>Fuel</option>
                    <option>Movie</option>
                    <option>Loan</option>
                    <option>Medical</option>
                    <option>Salary</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Division</label>
                  <select value={formData.division} className="w-full bg-slate-900 border border-slate-700 text-white p-3 rounded-lg focus:ring-2 ring-blue-500 outline-none transition" 
                    onChange={e => setFormData({...formData, division: e.target.value})}>
                    <option value="Personal">Personal</option>
                    <option value="Office">Office</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 mt-6 pt-4 border-t border-slate-700">
                {/* --- FIX 4: CORRECTED CANCEL BUTTON --- */}
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3 bg-slate-700 text-slate-300 rounded-lg hover:bg-slate-600 font-medium transition">Cancel</button>
                <button type="submit" className="flex-1 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-500 font-bold shadow-lg shadow-blue-600/20 transition">{editingId ? 'Update Entry' : 'Save Entry'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
