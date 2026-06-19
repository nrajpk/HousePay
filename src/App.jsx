import React, { useState, useMemo, useEffect } from 'react';
import { 
  Home, Building2, Receipt, Settings, Plus, ChevronRight, 
  ChevronLeft, CheckCircle2, Clock, AlertCircle, Calendar, 
  MoreVertical, FileText, SplitSquareHorizontal, Check, Zap, Droplet, Wifi, Wrench, Trash2, X
} from 'lucide-react';

// --- UTILS & HELPERS ---
const formatCurrency = (amount) => {
  if (isNaN(amount)) return 'AED 0';
  return new Intl.NumberFormat('en-AE', {
    style: 'currency',
    currency: 'AED',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (dateString) => {
  if (!dateString) return '';
  const options = { day: 'numeric', month: 'short', year: 'numeric' };
  return new Date(dateString).toLocaleDateString('en-US', options);
};

const isOverdue = (dateString) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dueDate = new Date(dateString);
  dueDate.setHours(0, 0, 0, 0);
  return dueDate < today;
};

const getDaysDifference = (dateString) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dueDate = new Date(dateString);
  dueDate.setHours(0, 0, 0, 0);
  const diffTime = dueDate - today;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

const calculateNextDueDate = (dateString, frequency) => {
  const date = new Date(dateString);
  switch (frequency) {
    case 'monthly': date.setMonth(date.getMonth() + 1); break;
    case 'bimonthly': date.setMonth(date.getMonth() + 2); break;
    case 'quarterly': date.setMonth(date.getMonth() + 3); break;
    case 'half-yearly': date.setMonth(date.getMonth() + 6); break;
    case 'yearly': date.setFullYear(date.getFullYear() + 1); break;
    default: return null; // 'once' or unknown
  }
  return date.toISOString().split('T')[0];
};

const getCategoryIcon = (category) => {
  switch (category) {
    case 'electricity': return <Zap className="text-amber-500" size={20} />;
    case 'water': return <Droplet className="text-blue-500" size={20} />;
    case 'internet': return <Wifi className="text-indigo-500" size={20} />;
    case 'maintenance': return <Wrench className="text-gray-500" size={20} />;
    default: return <FileText className="text-gray-400" size={20} />;
  }
};

// Custom Hook for LocalStorage
function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn('Error reading localStorage', error);
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.warn('Error setting localStorage', error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}


// --- COMPONENTS ---
const Badge = ({ children, variant = 'default' }) => {
  const variants = {
    default: 'bg-gray-100 text-gray-700',
    danger: 'bg-red-100 text-red-700',
    warning: 'bg-orange-100 text-orange-700',
    success: 'bg-emerald-100 text-emerald-700',
    primary: 'bg-blue-100 text-blue-700',
  };
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium tracking-wide ${variants[variant]}`}>
      {children}
    </span>
  );
};

// Custom Modal replacing window.confirm()
const ConfirmModal = ({ isOpen, title, message, onConfirm, onCancel, confirmText = "Confirm", isDanger = true }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl animate-in zoom-in-95 duration-200">
        <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
        <p className="text-gray-500 mb-6 text-sm">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-colors">
            Cancel
          </button>
          <button onClick={onConfirm} className={`flex-1 py-3 font-semibold rounded-xl text-white transition-colors ${isDanger ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'}`}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  // Navigation State
  const [activeTab, setActiveTab] = useState('home');
  const [navStack, setNavStack] = useState([]); 

  // Persistent Data State
  const [properties, setProperties] = useLocalStorage('housepay_properties', []);
  const [subProperties, setSubProperties] = useLocalStorage('housepay_subproperties', []);
  const [bills, setBills] = useLocalStorage('housepay_bills', []);
  
  // UI State
  const [toast, setToast] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false });

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  };

  const askConfirm = (title, message, onConfirm, confirmText = "Confirm", isDanger = true) => {
    setConfirmDialog({
      isOpen: true, title, message, confirmText, isDanger,
      onConfirm: () => { onConfirm(); setConfirmDialog({ isOpen: false }); },
      onCancel: () => setConfirmDialog({ isOpen: false })
    });
  };

  // Nav actions
  const pushScreen = (screen, params = {}) => setNavStack([...navStack, { screen, params }]);
  const popScreen = () => setNavStack(navStack.slice(0, -1));
  const changeTab = (tab) => { setActiveTab(tab); setNavStack([]); };

  // Derived State
  const currentView = navStack.length > 0 ? navStack[navStack.length - 1] : { screen: activeTab, params: {} };

  const activeBills = bills.filter(b => b.status === 'unpaid' || b.status === 'partially_paid');
  const paidBills = bills.filter(b => b.status === 'paid');
  
  const upcomingBills = useMemo(() => {
    return activeBills.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  }, [activeBills]);

  const totalDue = activeBills.reduce((sum, b) => sum + b.amount, 0);

  // --- CORE ACTIONS ---
  
  const handleAddProperty = (propertyData, newSubProps) => {
    const newPropId = `p_${Date.now()}`;
    const newProp = { id: newPropId, ...propertyData };
    setProperties([...properties, newProp]);

    if (newSubProps.length > 0) {
      const generatedSubProps = newSubProps.map((sp, i) => ({
        id: `sp_${Date.now()}_${i}`,
        propertyId: newPropId,
        name: sp.name
      }));
      setSubProperties([...subProperties, ...generatedSubProps]);
    }
    showToast('Property created successfully');
    popScreen();
  };

  const handleDeleteProperty = (propertyId) => {
    askConfirm(
      "Delete Property",
      "Are you sure? This will delete the property, all its sub-properties, and permanently remove all linked bills.",
      () => {
        setProperties(properties.filter(p => p.id !== propertyId));
        setSubProperties(subProperties.filter(sp => sp.propertyId !== propertyId));
        setBills(bills.filter(b => b.propertyId !== propertyId));
        showToast("Property deleted");
        popScreen();
      }
    );
  };

  const handleAddBill = (newBill) => {
    setBills([...bills, { ...newBill, id: `b_${Date.now()}` }]);
    showToast('Bill added successfully');
    popScreen();
  };

  const handleDeleteBill = (billId) => {
    askConfirm(
      "Delete Bill",
      "Are you sure you want to permanently delete this bill? This cannot be undone.",
      () => {
        setBills(bills.filter(b => b.id !== billId));
        showToast("Bill deleted");
        popScreen();
      }
    );
  };

  const handlePayBill = (billId) => {
    setBills(prev => {
      const updatedBills = [...prev];
      const billIndex = updatedBills.findIndex(b => b.id === billId);
      const bill = updatedBills[billIndex];

      // Mark current as paid
      updatedBills[billIndex] = { ...bill, status: 'paid' };
      if (bill.isSplit) {
        updatedBills[billIndex].splits = bill.splits.map(s => ({ ...s, status: 'paid' }));
      }

      // Generate next recurring bill if applicable
      if (bill.frequency && bill.frequency !== 'once') {
        const nextDate = calculateNextDueDate(bill.dueDate, bill.frequency);
        if (nextDate) {
          updatedBills.push({
            ...bill,
            id: `b_${Date.now()}`,
            dueDate: nextDate,
            status: 'unpaid',
            splits: bill.splits.map(s => ({ ...s, status: 'unpaid' }))
          });
        }
      }
      return updatedBills;
    });
    showToast('Payment marked successfully');
    popScreen();
  };

  const handlePaySplit = (billId, subPropId) => {
    setBills(prev => {
      const updatedBills = [...prev];
      const billIndex = updatedBills.findIndex(b => b.id === billId);
      const bill = updatedBills[billIndex];

      const newSplits = bill.splits.map(s => 
        s.subPropertyId === subPropId ? { ...s, status: 'paid' } : s
      );

      const allPaid = newSplits.every(s => s.status === 'paid');
      const newStatus = allPaid ? 'paid' : 'partially_paid';

      updatedBills[billIndex] = { ...bill, splits: newSplits, status: newStatus };
      
      // If fully paid and recurring, generate next
      if (allPaid && bill.frequency && bill.frequency !== 'once') {
        const nextDate = calculateNextDueDate(bill.dueDate, bill.frequency);
        if (nextDate) {
          updatedBills.push({
            ...bill,
            id: `b_${Date.now()}`,
            dueDate: nextDate,
            status: 'unpaid',
            splits: bill.splits.map(s => ({ ...s, status: 'unpaid' }))
          });
        }
      }

      return updatedBills;
    });
    showToast('Split payment recorded');
  };

  // --- UI COMPONENTS ---

  const TopBar = ({ title, showBack, rightAction }) => (
    <div className="flex items-center justify-between px-6 py-4 bg-white sticky top-0 z-10 border-b border-gray-100">
      <div className="flex items-center gap-3">
        {showBack && (
          <button onClick={popScreen} className="p-2 -ml-2 rounded-full hover:bg-gray-100 text-gray-700 transition-colors">
            <ChevronLeft size={24} />
          </button>
        )}
        <h1 className="text-xl font-bold text-gray-900">{title}</h1>
      </div>
      <div>{rightAction}</div>
    </div>
  );

  const BillListItem = ({ bill, onClick }) => {
    const prop = properties.find(p => p.id === bill.propertyId);
    const daysDiff = getDaysDifference(bill.dueDate);
    const isLate = isOverdue(bill.dueDate) && bill.status !== 'paid';
    const isDueSoon = daysDiff >= 0 && daysDiff <= 5 && bill.status !== 'paid';

    return (
      <div 
        onClick={() => onClick(bill)}
        className="flex items-center justify-between p-4 bg-white rounded-2xl mb-3 shadow-sm border border-gray-100 active:scale-[0.98] transition-transform cursor-pointer hover:border-blue-100 hover:shadow-md"
      >
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-2xl ${bill.status === 'paid' ? 'bg-gray-50' : isLate ? 'bg-red-50' : isDueSoon ? 'bg-orange-50' : 'bg-blue-50'}`}>
            {getCategoryIcon(bill.category)}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{bill.name}</h3>
            <p className="text-sm text-gray-500">{prop?.name || 'Unknown Property'}</p>
          </div>
        </div>
        <div className="text-right">
          <div className="font-bold text-gray-900">{formatCurrency(bill.amount)}</div>
          {bill.status === 'paid' ? (
            <span className="text-xs font-medium text-emerald-600 flex items-center justify-end gap-1 mt-1">
              <CheckCircle2 size={12} /> Paid
            </span>
          ) : bill.status === 'partially_paid' ? (
             <span className="text-xs font-medium text-blue-600 mt-1 block">Partial</span>
          ) : isLate ? (
             <span className="text-xs font-medium text-red-600 mt-1 block">Overdue by {Math.abs(daysDiff)}d</span>
          ) : isDueSoon ? (
             <span className="text-xs font-medium text-orange-600 mt-1 block">Due in {daysDiff}d</span>
          ) : (
             <span className="text-xs font-medium text-gray-500 mt-1 block">{formatDate(bill.dueDate)}</span>
          )}
        </div>
      </div>
    );
  };

  const EmptyState = ({ icon: Icon, title, message, actionText, onAction }) => (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6">
      <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-6">
        <Icon size={32} className="text-blue-500" />
      </div>
      <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-500 mb-8 max-w-[250px] mx-auto">{message}</p>
      {actionText && onAction && (
        <button onClick={onAction} className="bg-gray-900 text-white font-semibold py-3 px-8 rounded-xl shadow-md hover:bg-gray-800 transition-colors">
          {actionText}
        </button>
      )}
    </div>
  );

  // --- SCREENS ---

  const ScreenHome = () => {
    const urgentBills = upcomingBills.filter(b => isOverdue(b.dueDate) || getDaysDifference(b.dueDate) <= 5);
    
    return (
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
        <div className="px-6 pt-8 pb-6 bg-blue-600 rounded-b-[40px] shadow-lg">
          <div className="flex justify-between items-center mb-8">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white font-bold backdrop-blur-sm border border-white/30">
              ME
            </div>
            {/* Quick Add Menu Trigger could go here */}
          </div>
          <p className="text-blue-100 font-medium mb-1">Total pending this month</p>
          <h2 className="text-4xl font-extrabold text-white tracking-tight">{formatCurrency(totalDue)}</h2>
        </div>

        <div className="px-6 py-6">
          {properties.length === 0 ? (
            <EmptyState 
              icon={Building2}
              title="Welcome to HousePay"
              message="Get started by adding your first property or apartment."
              actionText="Add Property"
              onAction={() => pushScreen('add_property')}
            />
          ) : bills.length === 0 ? (
            <EmptyState 
              icon={Receipt}
              title="No bills added yet"
              message="You have properties but no bills to track. Add your first bill."
              actionText="Add Bill"
              onAction={() => pushScreen('add_property')} // Ensure user goes to property to start flow usually, or bill screen
            />
          ) : (
            <>
              <div className="flex justify-between items-end mb-4">
                <h3 className="text-lg font-bold text-gray-900">Action Needed</h3>
              </div>
              
              {urgentBills.length === 0 ? (
                <div className="bg-white p-6 rounded-3xl border border-gray-100 text-center shadow-sm">
                  <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <CheckCircle2 className="text-emerald-600" size={24} />
                  </div>
                  <p className="font-semibold text-gray-900">All caught up!</p>
                  <p className="text-sm text-gray-500">No urgent bills due soon.</p>
                </div>
              ) : (
                <div className="flex gap-4 overflow-x-auto pb-4 snap-x hide-scrollbar -mx-6 px-6">
                  {urgentBills.map(bill => {
                    const daysDiff = getDaysDifference(bill.dueDate);
                    const isLate = isOverdue(bill.dueDate);
                    return (
                      <div key={bill.id} onClick={() => pushScreen('bill_detail', { bill })} className="min-w-[240px] bg-white p-5 rounded-3xl shadow-sm border border-gray-100 snap-center cursor-pointer active:scale-95 transition-transform hover:border-blue-100 hover:shadow-md">
                        <div className="flex justify-between items-start mb-4">
                          <div className={`p-2.5 rounded-xl ${isLate ? 'bg-red-50 text-red-500' : 'bg-orange-50 text-orange-500'}`}>
                            {getCategoryIcon(bill.category)}
                          </div>
                          <Badge variant={isLate ? 'danger' : 'warning'}>
                            {isLate ? 'Overdue' : `${daysDiff} days left`}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-500 font-medium mb-1">{properties.find(p=>p.id===bill.propertyId)?.name}</p>
                        <h4 className="font-bold text-gray-900 truncate mb-3">{bill.name}</h4>
                        <div className="text-xl font-extrabold text-gray-900">{formatCurrency(bill.amount)}</div>
                      </div>
                    )
                  })}
                </div>
              )}

              <div className="flex justify-between items-end mt-8 mb-4">
                 <h3 className="text-lg font-bold text-gray-900">Upcoming Payments</h3>
              </div>
              <div className="space-y-3">
                {upcomingBills.filter(b => !urgentBills.includes(b)).slice(0, 5).map(bill => (
                  <BillListItem key={bill.id} bill={bill} onClick={(b) => pushScreen('bill_detail', { bill: b })} />
                ))}
                {upcomingBills.length === 0 && urgentBills.length === 0 && (
                   <p className="text-gray-500 text-center py-4 text-sm bg-gray-50 rounded-2xl border border-dashed border-gray-200">No upcoming bills for now.</p>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    );
  };

  const ScreenBills = () => {
    const [filter, setFilter] = useState('upcoming'); // upcoming, paid
    const displayBills = filter === 'upcoming' ? upcomingBills : paidBills;

    return (
      <div className="animate-in fade-in duration-200 min-h-full flex flex-col">
        <TopBar 
          title="All Bills" 
          rightAction={
            <button onClick={() => {
              if (properties.length === 0) {
                 showToast("Add a property first!");
                 pushScreen('add_property');
              } else {
                 pushScreen('add_bill');
              }
            }} className="bg-blue-600 text-white p-2 rounded-full shadow-md hover:bg-blue-700 transition-colors">
              <Plus size={20} />
            </button>
          } 
        />
        <div className="px-6 pb-6 flex-1 flex flex-col">
          <div className="flex bg-gray-200/60 p-1 rounded-xl mt-4 mb-6 shrink-0">
            <button 
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${filter === 'upcoming' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}
              onClick={() => setFilter('upcoming')}
            >
              Upcoming ({upcomingBills.length})
            </button>
            <button 
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${filter === 'paid' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}
              onClick={() => setFilter('paid')}
            >
              Paid ({paidBills.length})
            </button>
          </div>
          
          <div className="space-y-3 flex-1">
            {displayBills.map(bill => (
              <BillListItem key={bill.id} bill={bill} onClick={(b) => pushScreen('bill_detail', { bill: b })} />
            ))}
            {displayBills.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center opacity-60 pt-10">
                <FileText size={48} className="mb-4 text-gray-400" />
                <p className="font-semibold text-gray-700">No {filter} bills</p>
                <p className="text-sm text-gray-500 max-w-[200px] mx-auto mt-2">
                   {filter === 'upcoming' ? 'All clear! You have no pending bills to track.' : 'Payments you mark as paid will appear here.'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const ScreenBillDetail = () => {
    // Re-find bill to ensure we have fresh state if it updated
    const bill = bills.find(b => b.id === currentView.params.bill.id) || currentView.params.bill;
    if (!bill) return null; // Safe guard
    const property = properties.find(p => p.id === bill.propertyId);
    const isLate = isOverdue(bill.dueDate) && bill.status !== 'paid';

    return (
      <div className="animate-in slide-in-from-right-4 duration-200 bg-gray-50 min-h-screen">
        <TopBar 
          title="Bill Details" 
          showBack 
          rightAction={
            <button onClick={() => handleDeleteBill(bill.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors">
              <Trash2 size={20} />
            </button>
          }
        />
        
        <div className="px-6 pb-24">
          <div className="bg-white rounded-[32px] p-8 mt-4 shadow-sm border border-gray-100 text-center relative overflow-hidden">
             {/* Background decoration */}
             <div className={`absolute top-0 left-0 w-full h-2 ${bill.status === 'paid' ? 'bg-emerald-500' : isLate ? 'bg-red-500' : 'bg-blue-500'}`} />
             
             <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                {getCategoryIcon(bill.category)}
             </div>
             <h2 className="text-gray-500 font-medium mb-1">{bill.name}</h2>
             <div className="text-4xl font-extrabold text-gray-900 mb-4">{formatCurrency(bill.amount)}</div>
             
             <div className="flex justify-center gap-2 mb-6">
               <Badge variant={bill.status === 'paid' ? 'success' : isLate ? 'danger' : bill.status === 'partially_paid' ? 'primary' : 'warning'}>
                 {bill.status === 'paid' ? 'Paid' : bill.status === 'partially_paid' ? 'Partially Paid' : isLate ? 'Overdue' : 'Pending'}
               </Badge>
               <Badge variant="default">{bill.frequency}</Badge>
             </div>

             <div className="bg-gray-50 rounded-2xl p-4 text-left flex flex-col gap-3">
               <div className="flex justify-between items-center">
                 <span className="text-sm text-gray-500">Property</span>
                 <span className="text-sm font-semibold text-gray-900 flex items-center gap-1">
                   <Building2 size={14} className="text-gray-400"/> {property?.name || 'Deleted Property'}
                 </span>
               </div>
               <div className="flex justify-between items-center">
                 <span className="text-sm text-gray-500">Due Date</span>
                 <span className="text-sm font-semibold text-gray-900 flex items-center gap-1">
                   <Calendar size={14} className="text-gray-400"/> {formatDate(bill.dueDate)}
                 </span>
               </div>
             </div>
          </div>

          {bill.isSplit && (
            <div className="mt-8">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <SplitSquareHorizontal size={20} className="text-blue-600"/>
                Sub-Property Splits
              </h3>
              <div className="space-y-3">
                {bill.splits.map(split => {
                  const subProp = subProperties.find(sp => sp.id === split.subPropertyId);
                  const isPaid = split.status === 'paid';
                  return (
                    <div key={split.subPropertyId} className="bg-white p-4 rounded-2xl border border-gray-100 flex items-center justify-between shadow-sm">
                      <div>
                        <p className="font-semibold text-gray-900">{subProp?.name || 'Unknown Unit'}</p>
                        <p className="text-sm text-gray-500">{formatCurrency(split.amount)}</p>
                      </div>
                      {isPaid ? (
                        <div className="flex items-center gap-1 text-emerald-600 text-sm font-bold bg-emerald-50 px-3 py-1.5 rounded-full">
                          <CheckCircle2 size={16} /> Paid
                        </div>
                      ) : (
                        <button 
                          onClick={() => handlePaySplit(bill.id, split.subPropertyId)}
                          className="bg-gray-900 text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-gray-800 transition-colors"
                        >
                          Mark Paid
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </div>

        {/* Fixed Bottom Action Bar */}
        {bill.status !== 'paid' && (
          <div className="fixed bottom-0 w-full max-w-md bg-white border-t border-gray-100 p-6 pb-8 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)] z-10">
            <button 
              onClick={() => handlePayBill(bill.id)}
              className="w-full bg-blue-600 text-white font-bold text-lg py-4 rounded-2xl shadow-lg hover:bg-blue-700 active:scale-[0.98] transition-all flex justify-center items-center gap-2"
            >
              <Check size={24} /> Mark Full Bill as Paid
            </button>
            <p className="text-center text-xs text-gray-400 mt-3">This records payment & generates next cycle if recurring.</p>
          </div>
        )}
      </div>
    );
  };

  const ScreenAddProperty = () => {
    const [name, setName] = useState('');
    const [type, setType] = useState('apartment');
    const [subs, setSubs] = useState([]); // { id: temp, name: '' }

    const handleAddSub = () => setSubs([...subs, { id: Date.now(), name: '' }]);
    const handleRemoveSub = (id) => setSubs(subs.filter(s => s.id !== id));
    
    const updateSubName = (id, newName) => {
      setSubs(subs.map(s => s.id === id ? { ...s, name: newName } : s));
    };

    const handleSubmit = (e) => {
      e.preventDefault();
      // Filter out empty sub-properties
      const validSubs = subs.filter(s => s.name.trim() !== '');
      handleAddProperty({ name, type }, validSubs);
    };

    return (
      <div className="animate-in slide-in-from-bottom-4 duration-200 bg-gray-50 min-h-screen">
        <TopBar title="New Property" showBack />
        <form onSubmit={handleSubmit} className="px-6 py-6 space-y-6">
          <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Property Name</label>
              <input required type="text" placeholder="e.g. Al Nahda Complex" 
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Property Type</label>
              <select className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium capitalize"
                value={type} onChange={e => setType(e.target.value)}>
                {['apartment', 'villa', 'building', 'office', 'shop', 'land', 'other'].map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm">
             <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="font-bold text-gray-900">Sub-Properties</h3>
                  <p className="text-xs text-gray-500">Add individual units or apartments</p>
                </div>
                <button type="button" onClick={handleAddSub} className="text-blue-600 bg-blue-50 p-2 rounded-full hover:bg-blue-100 transition-colors">
                  <Plus size={20} />
                </button>
             </div>
             
             <div className="space-y-3">
               {subs.length === 0 && (
                 <p className="text-sm text-gray-400 italic bg-gray-50 p-3 rounded-xl border border-dashed border-gray-200 text-center">No sub-properties added</p>
               )}
               {subs.map((sub, index) => (
                 <div key={sub.id} className="flex items-center gap-2">
                   <input required type="text" placeholder={`Unit ${index + 1} Name (e.g. Apt 101)`} 
                    className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium"
                    value={sub.name} onChange={e => updateSubName(sub.id, e.target.value)} />
                   <button type="button" onClick={() => handleRemoveSub(sub.id)} className="p-3 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors">
                     <X size={20} />
                   </button>
                 </div>
               ))}
             </div>
          </div>

          <div className="pt-4 pb-20">
            <button type="submit" className="w-full bg-gray-900 text-white font-bold text-lg py-4 rounded-xl hover:bg-gray-800 transition-colors shadow-md">
              Create Property
            </button>
          </div>
        </form>
      </div>
    );
  };

  const ScreenAddBill = () => {
    const [formData, setFormData] = useState({
      name: '', amount: '', propertyId: properties[0]?.id || '', category: 'electricity', 
      dueDate: '', frequency: 'monthly', isSplit: false, splitType: 'equal'
    });
    // For custom splits
    const [customSplits, setCustomSplits] = useState({});

    const currentPropSubProps = subProperties.filter(sp => sp.propertyId === formData.propertyId);

    // Initialize custom splits when property changes
    useEffect(() => {
      const initial = {};
      currentPropSubProps.forEach(sp => initial[sp.id] = '');
      setCustomSplits(initial);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [formData.propertyId]);

    const handleCustomSplitChange = (id, val) => {
      setCustomSplits(prev => ({ ...prev, [id]: val }));
    };

    const handleSubmit = (e) => {
      e.preventDefault();
      const totalAmount = parseFloat(formData.amount);
      
      let finalSplits = [];
      if (formData.isSplit && currentPropSubProps.length > 0) {
        if (formData.splitType === 'equal') {
          const equalAmount = totalAmount / currentPropSubProps.length;
          finalSplits = currentPropSubProps.map(sp => ({
            subPropertyId: sp.id, 
            amount: equalAmount,
            status: 'unpaid'
          }));
        } else if (formData.splitType === 'custom') {
          // Validation: Custom splits must equal total amount
          const splitSum = Object.values(customSplits).reduce((sum, val) => sum + (parseFloat(val) || 0), 0);
          if (Math.abs(splitSum - totalAmount) > 0.01) { // 0.01 tolerance for floating point
             showToast(`Custom splits total (${formatCurrency(splitSum)}) must match bill amount (${formatCurrency(totalAmount)})`);
             return;
          }
          finalSplits = currentPropSubProps.map(sp => ({
            subPropertyId: sp.id, 
            amount: parseFloat(customSplits[sp.id]) || 0,
            status: 'unpaid'
          }));
        }
      }

      const newBill = {
        ...formData,
        amount: totalAmount,
        status: 'unpaid',
        splits: finalSplits
      };
      handleAddBill(newBill);
    };

    return (
      <div className="animate-in slide-in-from-bottom-4 duration-200 bg-gray-50 min-h-screen">
        <TopBar title="Add New Bill" showBack />
        <form onSubmit={handleSubmit} className="px-6 py-6 space-y-6">
          
          <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Bill Name</label>
              <input required type="text" placeholder="e.g. DEWA Electricity" 
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Amount (AED)</label>
                <input required type="number" step="0.01" min="0.01" placeholder="0.00" 
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                  value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Category</label>
                <select className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium capitalize"
                  value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                  {['electricity', 'water', 'internet', 'maintenance', 'rent', 'gas', 'other'].map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">First Due Date</label>
                <input required type="date" 
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-sm"
                  value={formData.dueDate} onChange={e => setFormData({...formData, dueDate: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Repeat</label>
                <select className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-sm"
                  value={formData.frequency} onChange={e => setFormData({...formData, frequency: e.target.value})}>
                  <option value="once">One-time</option>
                  <option value="monthly">Monthly</option>
                  <option value="bimonthly">Every 2 Months</option>
                  <option value="quarterly">Quarterly</option>
                  <option value="half-yearly">Half-Yearly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Link to Property</label>
              <select className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                value={formData.propertyId} onChange={e => setFormData({...formData, propertyId: e.target.value, isSplit: false})}>
                {properties.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>

            {currentPropSubProps.length > 0 && (
               <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-4">
                 <div className="flex items-center justify-between mb-3">
                   <div>
                     <p className="font-semibold text-blue-900 text-sm">Split across sub-properties?</p>
                     <p className="text-xs text-blue-700 mt-0.5">{currentPropSubProps.length} units available</p>
                   </div>
                   <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" checked={formData.isSplit} 
                        onChange={e => setFormData({...formData, isSplit: e.target.checked})} />
                      <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                 </div>

                 {formData.isSplit && (
                    <div className="pt-3 border-t border-blue-100 mt-2 space-y-3">
                       <select className="w-full bg-white border border-blue-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium"
                         value={formData.splitType} onChange={e => setFormData({...formData, splitType: e.target.value})}>
                         <option value="equal">Equal Split</option>
                         <option value="custom">Custom Amount Split</option>
                       </select>

                       {formData.splitType === 'custom' && (
                         <div className="space-y-2 bg-white p-3 rounded-xl border border-blue-100">
                           {currentPropSubProps.map(sp => (
                             <div key={sp.id} className="flex items-center justify-between gap-3">
                               <span className="text-sm font-medium text-gray-700 flex-1 truncate">{sp.name}</span>
                               <div className="relative w-28 shrink-0">
                                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs font-semibold">AED</span>
                                  <input type="number" step="0.01" min="0" required
                                    className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-10 pr-2 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    value={customSplits[sp.id] || ''} onChange={e => handleCustomSplitChange(sp.id, e.target.value)} />
                               </div>
                             </div>
                           ))}
                         </div>
                       )}
                    </div>
                 )}
               </div>
            )}
          </div>

          <div className="pt-2 pb-20">
            <button type="submit" className="w-full bg-gray-900 text-white font-bold text-lg py-4 rounded-xl hover:bg-gray-800 transition-colors shadow-md">
              Save Bill Tracker
            </button>
          </div>
        </form>
      </div>
    );
  };

  const ScreenProperties = () => (
    <div className="animate-in fade-in duration-200 min-h-full flex flex-col">
      <TopBar 
        title="Properties" 
        rightAction={
          <button onClick={() => pushScreen('add_property')} className="text-blue-600 font-semibold text-sm bg-blue-50 px-4 py-2 rounded-full hover:bg-blue-100 transition-colors">
            + Add
          </button>
        }
      />
      <div className="px-6 py-4 space-y-4 flex-1">
        {properties.length === 0 ? (
           <EmptyState 
             icon={Building2}
             title="No properties added"
             message="You need a property to assign bills to."
             actionText="Add your first property"
             onAction={() => pushScreen('add_property')}
           />
        ) : (
          properties.map(property => {
            const propBills = activeBills.filter(b => b.propertyId === property.id);
            const propTotalDue = propBills.reduce((s, b) => s + b.amount, 0);
            const subs = subProperties.filter(sp => sp.propertyId === property.id);

            return (
              <div key={property.id} className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm relative group overflow-hidden">
                <button 
                  onClick={(e) => { e.stopPropagation(); handleDeleteProperty(property.id); }}
                  className="absolute top-4 right-4 p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                >
                  <Trash2 size={18} />
                </button>
                <div className="flex justify-between items-start mb-5 pr-8">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
                      <Building2 size={24} />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 text-lg">{property.name}</h3>
                      <p className="text-sm text-gray-500 capitalize">{property.type}</p>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-gray-50 rounded-2xl p-3 border border-gray-100">
                     <p className="text-xs text-gray-500 font-medium mb-1">Active Bills</p>
                     <p className="font-bold text-gray-900">{propBills.length}</p>
                  </div>
                  <div className="bg-red-50/50 rounded-2xl p-3 border border-red-100">
                     <p className="text-xs text-red-500 font-medium mb-1">Total Due</p>
                     <p className="font-bold text-red-700">{formatCurrency(propTotalDue)}</p>
                  </div>
                </div>

                {subs.length > 0 && (
                  <div className="border-t border-gray-100 pt-3 mt-2">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Sub-Properties ({subs.length})</p>
                    <div className="flex flex-wrap gap-2">
                      {subs.map(sub => (
                        <span key={sub.id} className="text-xs font-medium bg-gray-100 text-gray-600 px-2.5 py-1 rounded-lg border border-gray-200">
                          {sub.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  );

  // --- MAIN RENDER ---
  return (
    <div className="bg-black/5 min-h-screen flex justify-center font-sans">
      <div className="w-full max-w-md bg-white min-h-screen relative shadow-2xl flex flex-col sm:border-x border-gray-200 overflow-hidden">
        
        {/* Global Confirm Modal */}
        <ConfirmModal {...confirmDialog} />

        {/* Toast Notification */}
        {toast && (
          <div className="absolute top-6 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-top-4 fade-in duration-300">
            <div className="bg-gray-900 text-white px-5 py-3 rounded-full shadow-xl font-medium text-sm flex items-center gap-2 border border-gray-700">
              <CheckCircle2 size={18} className="text-emerald-400" />
              {toast}
            </div>
          </div>
        )}

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto hide-scrollbar relative bg-gray-50/50">
           {currentView.screen === 'home' && <ScreenHome />}
           {currentView.screen === 'bills' && <ScreenBills />}
           {currentView.screen === 'properties' && <ScreenProperties />}
           {currentView.screen === 'bill_detail' && <ScreenBillDetail />}
           {currentView.screen === 'add_bill' && <ScreenAddBill />}
           {currentView.screen === 'add_property' && <ScreenAddProperty />}
        </div>

        {/* Bottom Navigation (Only visible on root tabs) */}
        {navStack.length === 0 && (
          <div className="bg-white border-t border-gray-100 px-6 py-4 pb-8 flex justify-between items-center z-20 shrink-0 shadow-[0_-5px_20px_-15px_rgba(0,0,0,0.1)]">
            <button onClick={() => changeTab('home')} className={`flex flex-col items-center gap-1.5 transition-colors ${activeTab === 'home' ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}>
              <Home size={24} className={activeTab === 'home' ? 'fill-blue-50 text-blue-600' : ''} />
              <span className="text-[10px] font-bold tracking-wide">HOME</span>
            </button>
            <button onClick={() => changeTab('bills')} className={`flex flex-col items-center gap-1.5 transition-colors ${activeTab === 'bills' ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}>
              <Receipt size={24} className={activeTab === 'bills' ? 'fill-blue-50 text-blue-600' : ''} />
              <span className="text-[10px] font-bold tracking-wide">BILLS</span>
            </button>
            <button onClick={() => changeTab('properties')} className={`flex flex-col items-center gap-1.5 transition-colors ${activeTab === 'properties' ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}>
              <Building2 size={24} className={activeTab === 'properties' ? 'fill-blue-50 text-blue-600' : ''} />
              <span className="text-[10px] font-bold tracking-wide">PROPERTIES</span>
            </button>
            <button className="flex flex-col items-center gap-1.5 text-gray-400 hover:text-gray-600 transition-colors">
              <Settings size={24} />
              <span className="text-[10px] font-bold tracking-wide">SETTINGS</span>
            </button>
          </div>
        )}
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
    </div>
  );
}