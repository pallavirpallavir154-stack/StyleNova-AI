import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { ShieldCheck, Users, ShieldAlert, Plus, Trash2 } from 'lucide-react';

export default function Admin() {
  const { token, user } = useSelector((state) => state.auth);
  
  const [summary, setSummary] = useState(null);
  const [userList, setUserList] = useState([]);
  const [loading, setLoading] = useState(true);

  // New product form states
  const [prodName, setProdName] = useState('');
  const [prodBrand, setProdBrand] = useState('');
  const [prodCategory, setProdCategory] = useState('skincare');
  const [prodSubcat, setProdSubcat] = useState('');
  const [prodConcern, setProdConcern] = useState('');
  const [prodType, setProdType] = useState('');
  const [prodPrice, setProdPrice] = useState(15.00);

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchAdminData();
    }
  }, [token, user]);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const sumRes = await fetch('/api/admin/summary', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (sumRes.ok) {
        setSummary(await sumRes.json());
      }

      const userRes = await fetch('/api/admin/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (userRes.ok) {
        setUserList(await userRes.json());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    try {
      const res = await fetch(`/api/admin/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ role: newRole })
      });
      if (res.ok) {
        fetchAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddProductSubmit = async (e) => {
    e.preventDefault();
    if (!prodName || !prodBrand) return;

    try {
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: prodName,
          brand: prodBrand,
          category: prodCategory,
          subcategory: prodSubcat,
          skin_concern: prodConcern,
          skin_type: prodType,
          price: prodPrice
        })
      });
      if (res.ok) {
        setProdName('');
        setProdBrand('');
        setProdSubcat('');
        setProdConcern('');
        setProdType('');
        
        fetchAdminData();
        alert("Product added successfully!");
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="p-8 text-center text-red-500 font-bold">
        <ShieldAlert className="w-12 h-12 mx-auto mb-4" />
        <span>Access Denied. Administrator credentials required.</span>
      </div>
    );
  }

  if (loading) {
    return <div className="py-12 text-center text-slate-400">Loading admin variables...</div>;
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-2">
          <ShieldCheck className="w-8 h-8 text-luxury-purple" />
          Admin Panel Dashboard
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage registered users, moderate posts, and register custom makeup/skincare catalog products.</p>
      </div>

      {/* Summary Stats cards */}
      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[
            { label: "Total Users", val: summary.users_count },
            { label: "Skin Tests Run", val: summary.analyses_count },
            { label: "Wardrobe Items", val: summary.wardrobe_count },
            { label: "Forum Posts", val: summary.posts_count },
            { label: "Products Registered", val: summary.products_count }
          ].map((stat, idx) => (
            <div key={idx} className="p-4 rounded-2xl bg-luxury-purple/5 border border-luxury-purple/10 text-center">
              <span className="block text-[10px] text-slate-400 font-bold uppercase">{stat.label}</span>
              <span className="block text-2xl font-extrabold text-luxury-purple mt-1">{stat.val}</span>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Users list */}
        <div className="lg:col-span-2 p-6 rounded-3xl border border-luxury-purple/10 dark:border-white/5 glass-panel-light dark:glass-panel-dark">
          <h2 className="font-bold text-lg mb-6 flex items-center gap-2">
            <Users className="w-5 h-5 text-luxury-purple animate-float" />
            Registered User Directory
          </h2>

          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
            {userList.map((usr) => (
              <div key={usr.id} className="p-4 bg-luxury-purple/5 rounded-2xl border border-luxury-purple/10 flex justify-between items-center text-sm">
                <div>
                  <span className="font-bold">{usr.username}</span>
                  <span className="block text-xs text-slate-400 mt-0.5">{usr.email}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${usr.role === 'admin' ? 'bg-luxury-pink/10 text-luxury-pink' : 'bg-slate-300/10 text-slate-500'}`}>
                    {usr.role.toUpperCase()}
                  </span>
                  {usr.id !== user.id && (
                    <button 
                      onClick={() => handleRoleChange(usr.id, usr.role)}
                      className="px-3 py-1.5 rounded-xl border border-luxury-purple/20 text-xs font-semibold hover:bg-luxury-purple hover:text-white transition-all"
                    >
                      Toggle Admin
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Add Product Form */}
        <div className="lg:col-span-1">
          <div className="p-6 rounded-3xl border border-luxury-purple/10 dark:border-white/5 glass-panel-light dark:glass-panel-dark">
            <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-luxury-purple" />
              Register Product
            </h2>

            <form onSubmit={handleAddProductSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Product Name</label>
                <input
                  type="text"
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  placeholder="Ceramide Cream"
                  required
                  className="w-full text-xs p-2.5 bg-white/5 border border-luxury-purple/15 dark:border-white/10 dark:bg-black/25 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Brand Name</label>
                <input
                  type="text"
                  value={prodBrand}
                  onChange={(e) => setProdBrand(e.target.value)}
                  placeholder="CeraVe"
                  required
                  className="w-full text-xs p-2.5 bg-white/5 border border-luxury-purple/15 dark:border-white/10 dark:bg-black/25 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Category</label>
                <select
                  value={prodCategory}
                  onChange={(e) => setProdCategory(e.target.value)}
                  className="w-full text-xs p-2.5 bg-white/5 border border-luxury-purple/15 dark:border-white/10 dark:bg-black/25 rounded-xl"
                >
                  <option value="skincare">Skincare</option>
                  <option value="makeup">Makeup / Colors</option>
                  <option value="wellness">Wellness Supplement</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Subcategory (e.g. Moisturizer)</label>
                <input
                  type="text"
                  value={prodSubcat}
                  onChange={(e) => setProdSubcat(e.target.value)}
                  placeholder="Moisturizer"
                  required
                  className="w-full text-xs p-2.5 bg-white/5 border border-luxury-purple/15 dark:border-white/10 dark:bg-black/25 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Target Skin Type / Concerns</label>
                <input
                  type="text"
                  value={prodType}
                  onChange={(e) => setProdType(e.target.value)}
                  placeholder="Dry, Combination"
                  className="w-full text-xs p-2.5 bg-white/5 border border-luxury-purple/15 dark:border-white/10 dark:bg-black/25 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={prodPrice}
                    onChange={(e) => setProdPrice(parseFloat(e.target.value))}
                    required
                    className="w-full text-xs p-2.5 bg-white/5 border border-luxury-purple/15 dark:border-white/10 dark:bg-black/25 rounded-xl"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-luxury-purple text-white text-xs font-bold hover:opacity-95 shadow-neon"
              >
                Add Product to Catalog
              </button>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
