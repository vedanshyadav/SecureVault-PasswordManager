'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PasswordGenerator } from '@/components/password-generator';
import { VaultItemCard } from '@/components/vault-item-card';
import { VaultItemDialog } from '@/components/vault-item-dialog';
import { getSession, logoutUser, getVaultItems, saveVaultItem, updateVaultItem, deleteVaultItem, VaultItem } from '@/lib/storage';
import { Plus, Search, LogOut, Shield } from 'lucide-react';
import { toast } from 'sonner';

export default function VaultPage() {
  const router = useRouter();
  const [items, setItems] = useState<VaultItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<VaultItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDialog, setShowDialog] = useState(false);
  const [editingItem, setEditingItem] = useState<VaultItem | null>(null);
  const [generatedPassword, setGeneratedPassword] = useState<string | undefined>();
  const [session, setSession] = useState<{ userId: string; email: string; masterPassword: string } | null>(null);

  useEffect(() => {
    const currentSession = getSession();
    if (!currentSession) {
      router.push('/login');
      return;
    }
    setSession(currentSession);
    loadItems(currentSession);
  }, [router]);

  const loadItems = (currentSession: { userId: string; email: string; masterPassword: string }) => {
    try {
      const vaultItems = getVaultItems(currentSession.userId, currentSession.masterPassword);
      setItems(vaultItems);
      setFilteredItems(vaultItems);
    } catch (error) {
      toast.error('Failed to load vault items');
    }
  };

  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredItems(items);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = items.filter(item =>
      item.title.toLowerCase().includes(query) ||
      item.username.toLowerCase().includes(query) ||
      item.url.toLowerCase().includes(query) ||
      item.notes.toLowerCase().includes(query)
    );
    setFilteredItems(filtered);
  }, [searchQuery, items]);

  const handleSave = (data: Omit<VaultItem, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!session) return;

    try {
      if (editingItem) {
        updateVaultItem(session.userId, session.masterPassword, editingItem.id, data);
        toast.success('Item updated successfully');
      } else {
        saveVaultItem(session.userId, session.masterPassword, data);
        toast.success('Item saved successfully');
      }
      loadItems(session);
      setEditingItem(null);
      setGeneratedPassword(undefined);
    } catch (error) {
      toast.error('Failed to save item');
    }
  };

  const handleDelete = (id: string) => {
    if (!session) return;

    try {
      deleteVaultItem(session.userId, id);
      toast.success('Item deleted successfully');
      loadItems(session);
    } catch (error) {
      toast.error('Failed to delete item');
    }
  };

  const handleLogout = () => {
    logoutUser();
    router.push('/login');
  };

  const handleUsePassword = (password: string) => {
    setGeneratedPassword(password);
    setShowDialog(true);
  };

  if (!session) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <header className="border-b bg-white shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">SecureVault</h1>
                <p className="text-sm text-gray-500">{session.email}</p>
              </div>
            </div>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <PasswordGenerator onUsePassword={handleUsePassword} />
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search vault items..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button onClick={() => {
                setEditingItem(null);
                setGeneratedPassword(undefined);
                setShowDialog(true);
              }}>
                <Plus className="h-4 w-4 mr-2" />
                Add Item
              </Button>
            </div>

            {filteredItems.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg border-2 border-dashed">
                <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {searchQuery ? 'No items found' : 'Your vault is empty'}
                </h3>
                <p className="text-gray-500 mb-4">
                  {searchQuery ? 'Try a different search term' : 'Generate a password and save it to get started'}
                </p>
                {!searchQuery && (
                  <Button onClick={() => setShowDialog(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Your First Item
                  </Button>
                )}
              </div>
            ) : (
              <div className="grid gap-4">
                {filteredItems.map((item) => (
                  <VaultItemCard
                    key={item.id}
                    item={item}
                    onEdit={(item) => {
                      setEditingItem(item);
                      setGeneratedPassword(undefined);
                      setShowDialog(true);
                    }}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <VaultItemDialog
        open={showDialog}
        onOpenChange={setShowDialog}
        item={editingItem}
        onSave={handleSave}
        generatedPassword={generatedPassword}
      />
    </div>
  );
}
