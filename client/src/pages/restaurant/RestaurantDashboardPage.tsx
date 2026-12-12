import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.tsx';
import { useLanguage } from '../../context/LanguageContext.tsx';
import {
  getRestaurantDashboardApi,
  
  getRestaurantOrdersApi,
  acceptOrderApi,
  rejectOrderApi,
  startPreparingOrderApi,
  markOrderReadyApi,
  toggleRestaurantOpenStatusApi,
  createCategoryApi,
  createMenuItemApi,
  updateMenuItemApi,
  toggleItemAvailabilityApi,
  deleteMenuItemApi,
  getMyRestaurantApi,
  updateMyRestaurantApi,
  uploadDishPhotoApi,
  getRestaurantServiceAreasApi,
  addRestaurantServiceAreaApi,
  updateRestaurantServiceAreaApi,
  deleteRestaurantServiceAreaApi,
} from '../../api/services.ts';
import { Order, Restaurant, MenuCategory, MenuItem } from '../../types/index.ts';
import { CookingHeroAnimation } from '../../components/FoodIllustrations.tsx';
import { BackButton } from '../../components/BackButton.tsx';
import {
  IS_DEMO_OTP_MODE,
  DEMO_ROLE_ACCOUNTS,
} from '../../config/authConfig.ts';
import {
  Store,
  CheckCircle2,
  XCircle,
  Plus,
  RefreshCw,
  MapPin,
  Flame,
  Package,
  ShieldAlert,
  ArrowLeft,
  LogOut,
  Sparkles,
  UtensilsCrossed,
  ChefHat,
  Clock,
  IndianRupee,
  Building2,
  History,
  Timer,
  ChevronRight,
  CheckCircle,
  Edit3,
  UploadCloud,
  Trash2,
  Check,
  AlertCircle,
  X,
  Phone,
  Search,
  Layers,
  MapPinned,
} from 'lucide-react';

type DashboardSection =
  | 'OVERVIEW'
  | 'ORDERS'
  | 'HISTORY'
  | 'MENU'
  | 'DETAILS'
  | 'SERVICE_AREAS'
  | 'EARNINGS';

export const RestaurantDashboardPage: React.FC = () => {
  const { user, isAuthenticated, logout, openLoginModal } = useAuth();
  const { isMarathi, isHindi } = useLanguage();
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState<DashboardSection>('OVERVIEW');
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [metrics, setMetrics] = useState<any>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('ALL');
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isForbidden, setIsForbidden] = useState<boolean>(false);
  const [isNotFound, setIsNotFound] = useState<boolean>(false);

  // New Category & Item Form States
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatLocalName, setNewCatLocalName] = useState('');

  const [isAddingItem, setIsAddingItem] = useState(false);
  const [newItemCatId, setNewItemCatId] = useState('');
  const [newItemName, setNewItemName] = useState('');
  const [newItemLocalName, setNewItemLocalName] = useState('');
  const [newItemPrice, setNewItemPrice] = useState<number>(100);
  const [newItemDescription, setNewItemDescription] = useState('');
  const [newItemIsVeg, setNewItemIsVeg] = useState(true);
  const [newItemPrepTime, setNewItemPrepTime] = useState(15);

  // Dish Photo Upload States
  const [newItemImagePreview, setNewItemImagePreview] = useState<string | null>(null);
  const [newItemImageBase64, setNewItemImageBase64] = useState<string | null>(null);
  const [dishPhotoError, setDishPhotoError] = useState<string | null>(null);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);

  // Restaurant Details Edit States
  const [isEditingDetails, setIsEditingDetails] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    description: '',
    phone: '',
    landmarkAddress: '',
    openingTime: '07:30',
    closingTime: '21:30',
    pureVeg: false,
    businessType: 'RESTAURANT',
    fssaiNumber: '',
  });
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [editSuccess, setEditSuccess] = useState<string | null>(null);

  // Menu Filtering & Search States
  const [menuFilter, setMenuFilter] = useState<'ALL' | 'VEG' | 'NON_VEG'>('ALL');
  const [menuSearch, setMenuSearch] = useState<string>('');

  // Dish Item Edit States
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [editItemName, setEditItemName] = useState('');
  const [editItemLocalName, setEditItemLocalName] = useState('');
  const [editItemPrice, setEditItemPrice] = useState<number>(100);
  const [editItemDescription, setEditItemDescription] = useState('');
  const [editItemIsVeg, setEditItemIsVeg] = useState(true);
  const [editItemPrepTime, setEditItemPrepTime] = useState(15);
  const [editItemImagePreview, setEditItemImagePreview] = useState<string | null>(null);
  const [editItemImageBase64, setEditItemImageBase64] = useState<string | null>(null);
  const [isSavingEditItem, setIsSavingEditItem] = useState(false);
  const [editItemError, setEditItemError] = useState<string | null>(null);

  // Service Areas Management States
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [configuredServiceAreas, setConfiguredServiceAreas] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [availablePlatformAreas, setAvailablePlatformAreas] = useState<any[]>([]);
  const [serviceAreaSearch, setServiceAreaSearch] = useState<string>('');
  const [serviceAreaStatusFilter, setServiceAreaStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  const [loadingServiceAreas, setLoadingServiceAreas] = useState<boolean>(false);

  // Add Service Area Modal State
  const [isAddingServiceArea, setIsAddingServiceArea] = useState(false);
  const [selectedAreaIdToAdd, setSelectedAreaIdToAdd] = useState('');
  const [addAreaFeeOverride, setAddAreaFeeOverride] = useState<string>('');
  const [addAreaMinOrder, setAddAreaMinOrder] = useState<string>('');
  const [addAreaEstMinutes, setAddAreaEstMinutes] = useState<number>(35);
  const [addAreaLoading, setAddAreaLoading] = useState(false);
  const [addAreaError, setAddAreaError] = useState<string | null>(null);

  // Edit Service Area Modal State
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [editingServiceArea, setEditingServiceArea] = useState<any | null>(null);
  const [editAreaFeeOverride, setEditAreaFeeOverride] = useState<string>('');
  const [editAreaMinOrder, setEditAreaMinOrder] = useState<string>('');
  const [editAreaEstMinutes, setEditAreaEstMinutes] = useState<number>(35);
  const [editAreaLoading, setEditAreaLoading] = useState(false);
  const [editAreaError, setEditAreaError] = useState<string | null>(null);

  // Remove Service Area Modal State
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [removingServiceArea, setRemovingServiceArea] = useState<any | null>(null);
  const [removeAreaLoading, setRemoveAreaLoading] = useState(false);
  const [removeAreaError, setRemoveAreaError] = useState<string | null>(null);

  const [prepTimeModalOrderId, setPrepTimeModalOrderId] = useState<string | null>(null);
  const [selectedPrepMinutes, setSelectedPrepMinutes] = useState<number>(20);

  const isAuthorizedRole = user && ['RESTAURANT_OWNER', 'RESTAURANT_STAFF', 'ADMIN'].includes(user.role);

  const fetchDashboardData = useCallback(async (manual = false) => {
    if (!isAuthenticated) return;
    if (!isAuthorizedRole) {
      setIsForbidden(true);
      setLoading(false);
      return;
    }

    if (manual) setRefreshing(true);
    setLoadingServiceAreas(true);
    try {
      const [dashRes, ordersRes, restRes, serviceAreasRes] = await Promise.all([
        getRestaurantDashboardApi(),
        getRestaurantOrdersApi({
          status: orderStatusFilter !== 'ALL' ? orderStatusFilter : undefined,
        }),
        getMyRestaurantApi(),
        getRestaurantServiceAreasApi().catch(() => ({ success: false, data: null })),
      ]);

      if (dashRes.success) {
        setMetrics(dashRes.data.metrics);
      }
      if (ordersRes.success) {
        setOrders(ordersRes.data);
      }
      if (restRes.success) {
        setRestaurant(restRes.data);
      }
      if (serviceAreasRes?.success && serviceAreasRes.data) {
        setConfiguredServiceAreas(serviceAreasRes.data.configuredAreas || []);
        setAvailablePlatformAreas(serviceAreasRes.data.availableAreas || []);
      }
      setError(null);
      setIsForbidden(false);
      setIsNotFound(false);
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const status = (err as any).response?.status;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const message = (err as any).response?.data?.message || (err as any).message;

      if (
        status === 403 ||
        message?.toLowerCase().includes('forbidden') ||
        message?.toLowerCase().includes('restricted to roles')
      ) {
        setIsForbidden(true);
      } else if (status === 404 || message?.toLowerCase().includes('no restaurant')) {
        setIsNotFound(true);
      } else {
        setError(message || 'Failed to load restaurant data.');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingServiceAreas(false);
    }
  }, [isAuthenticated, isAuthorizedRole, orderStatusFilter]);

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(() => {
      if (isAuthorizedRole && !isForbidden) {
        fetchDashboardData();
      }
    }, 12000);
    return () => clearInterval(interval);
  }, [fetchDashboardData, isAuthorizedRole, isForbidden]);

  const handleToggleOpen = async () => {
    try {
      const res = await toggleRestaurantOpenStatusApi();
      if (res.success && restaurant) {
        setRestaurant({ ...restaurant, isOpen: res.data.isOpen });
      }
    } catch (err) {
      console.error('Failed to toggle open status:', err);
    }
  };

  const handleAcceptOrder = async (orderId: string) => {
    try {
      await acceptOrderApi(orderId);
      await fetchDashboardData();
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      alert((err as any).response?.data?.message || (err as any).message || 'Failed to accept order');
    }
  };

  const handleRejectOrder = async (orderId: string) => {
    const reason = prompt(
      'Please enter reason for rejecting order:',
      'Kitchen overloaded / items out of stock'
    );
    if (reason) {
      try {
        await rejectOrderApi(orderId, reason);
        await fetchDashboardData();
      } catch (err: unknown) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        alert((err as any).response?.data?.message || (err as any).message || 'Failed to reject order');
      }
    }
  };

  const handleStartPreparing = async (orderId: string, prepTime: number) => {
    try {
      await startPreparingOrderApi(orderId, prepTime);
      setPrepTimeModalOrderId(null);
      await fetchDashboardData();
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      alert((err as any).response?.data?.message || (err as any).message || 'Failed to update preparation status');
    }
  };

  const handleMarkReady = async (orderId: string) => {
    try {
      await markOrderReadyApi(orderId);
      await fetchDashboardData();
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      alert((err as any).response?.data?.message || (err as any).message || 'Failed to mark order ready');
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    try {
      await createCategoryApi({ name: newCatName, localName: newCatLocalName || undefined });
      setNewCatName('');
      setNewCatLocalName('');
      setIsAddingCategory(false);
      await fetchDashboardData();
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      alert((err as any).response?.data?.message || (err as any).message || 'Failed to create category');
    }
  };

  const processImageFile = (file: File) => {
    setDishPhotoError(null);
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (!validTypes.includes(file.type.toLowerCase())) {
      setDishPhotoError('Invalid file type. Please upload a JPEG, PNG, or WebP image.');
      return;
    }
    const MAX_SIZE = 5 * 1024 * 1024; // 5 MB
    if (file.size > MAX_SIZE) {
      setDishPhotoError('Image is too large. Maximum allowed size is 5 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setNewItemImagePreview(result);
      setNewItemImageBase64(result);
    };
    reader.onerror = () => {
      setDishPhotoError('Failed to read image file.');
    };
    reader.readAsDataURL(file);
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  const handlePhotoDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingPhoto(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  const handleRemoveDishPhoto = () => {
    setNewItemImagePreview(null);
    setNewItemImageBase64(null);
    setDishPhotoError(null);
  };

  const handleStartEditDetails = () => {
    if (!restaurant) return;
    setEditForm({
      name: restaurant.name || '',
      description: restaurant.description || '',
      phone: restaurant.phone || '',
      landmarkAddress: restaurant.landmarkAddress || '',
      openingTime: restaurant.openingTime || '07:30',
      closingTime: restaurant.closingTime || '21:30',
      pureVeg: Boolean(restaurant.pureVeg),
      businessType: restaurant.businessType || 'RESTAURANT',
      fssaiNumber: restaurant.fssaiNumber || '',
    });
    setEditError(null);
    setEditSuccess(null);
    setIsEditingDetails(true);
  };

  const handleSaveRestaurantDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editForm.name.trim()) {
      setEditError('Restaurant name is required.');
      return;
    }
    if (!editForm.phone.trim()) {
      setEditError('Contact phone number is required.');
      return;
    }

    setEditLoading(true);
    setEditError(null);
    setEditSuccess(null);

    try {
      const res = await updateMyRestaurantApi(editForm);
      if (res.success && res.data) {
        setRestaurant(res.data);
        setEditSuccess('Restaurant details updated successfully!');
        setTimeout(() => {
          setIsEditingDetails(false);
          setEditSuccess(null);
        }, 600);
      }
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setEditError((err as any).response?.data?.message || (err as any).message || 'Failed to update restaurant details');
    } finally {
      setEditLoading(false);
    }
  };

  const handleCancelEditDetails = () => {
    setIsEditingDetails(false);
    setEditError(null);
    setEditSuccess(null);
  };

  const handleCreateMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemCatId || !newItemName.trim()) return;
    try {
      setIsUploadingPhoto(true);
      let uploadedImageUrl: string | undefined = undefined;

      if (newItemImageBase64) {
        const uploadRes = await uploadDishPhotoApi({
          image: newItemImageBase64,
          fileName: newItemName.toLowerCase().replace(/[^a-z0-9]/g, '-'),
        });
        if (uploadRes.success && uploadRes.data?.imageUrl) {
          uploadedImageUrl = uploadRes.data.imageUrl;
        }
      }

      await createMenuItemApi({
        categoryId: newItemCatId,
        name: newItemName.trim(),
        localName: newItemLocalName.trim() || undefined,
        description: newItemDescription.trim() || undefined,
        price: Number(newItemPrice),
        imageUrl: uploadedImageUrl,
        isVeg: newItemIsVeg,
        prepTimeMinutes: Number(newItemPrepTime),
      });

      setNewItemName('');
      setNewItemLocalName('');
      setNewItemDescription('');
      setNewItemImagePreview(null);
      setNewItemImageBase64(null);
      setDishPhotoError(null);
      setIsAddingItem(false);
      await fetchDashboardData();
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      alert((err as any).response?.data?.message || (err as any).message || 'Failed to create menu item');
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleToggleItemStock = async (itemId: string) => {
    try {
      await toggleItemAvailabilityApi(itemId);
      await fetchDashboardData();
    } catch (err) {
      console.error('Failed to toggle stock status:', err);
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    if (confirm('Delete this menu item?')) {
      try {
        await deleteMenuItemApi(itemId);
        await fetchDashboardData();
      } catch (err) {
        console.error('Failed to delete item:', err);
      }
    }
  };

  const handleOpenEditItem = (item: MenuItem) => {
    setEditingItem(item);
    setEditItemName(item.name || '');
    setEditItemLocalName(item.localName || '');
    setEditItemPrice(item.price || 0);
    setEditItemDescription(item.description || '');
    setEditItemIsVeg(item.isVeg ?? true);
    setEditItemPrepTime(item.prepTimeMinutes || 15);
    setEditItemImagePreview(item.imageUrl || null);
    setEditItemImageBase64(null);
    setEditItemError(null);
  };

  const handleCancelEditItem = () => {
    setEditingItem(null);
    setEditItemImagePreview(null);
    setEditItemImageBase64(null);
    setEditItemError(null);
  };

  const processEditImageFile = (file: File) => {
    setEditItemError(null);
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (!validTypes.includes(file.type.toLowerCase())) {
      setEditItemError('Invalid file type. Please upload a JPEG, PNG, or WebP image.');
      return;
    }
    const MAX_SIZE = 5 * 1024 * 1024; // 5 MB
    if (file.size > MAX_SIZE) {
      setEditItemError('Image is too large. Maximum allowed size is 5 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setEditItemImagePreview(result);
      setEditItemImageBase64(result);
    };
    reader.onerror = () => {
      setEditItemError('Failed to read image file.');
    };
    reader.readAsDataURL(file);
  };

  const handleEditPhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processEditImageFile(file);
    }
  };

  const handleRemoveEditDishPhoto = () => {
    setEditItemImagePreview(null);
    setEditItemImageBase64(null);
    setEditItemError(null);
  };

  const handleSaveEditItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !editItemName.trim()) return;

    setIsSavingEditItem(true);
    setEditItemError(null);

    try {
      let uploadedImageUrl: string | undefined = editingItem.imageUrl || undefined;

      if (editItemImageBase64) {
        const uploadRes = await uploadDishPhotoApi({
          image: editItemImageBase64,
          fileName: editItemName.toLowerCase().replace(/[^a-z0-9]/g, '-'),
        });
        if (uploadRes.success && uploadRes.data?.imageUrl) {
          uploadedImageUrl = uploadRes.data.imageUrl;
        }
      } else if (editItemImagePreview === null) {
        // Explicitly removed photo
        uploadedImageUrl = '';
      }

      await updateMenuItemApi(editingItem.id, {
        name: editItemName.trim(),
        localName: editItemLocalName.trim() || undefined,
        description: editItemDescription.trim() || undefined,
        price: Number(editItemPrice),
        imageUrl: uploadedImageUrl,
        isVeg: editItemIsVeg,
        prepTimeMinutes: Number(editItemPrepTime),
      });

      setEditingItem(null);
      await fetchDashboardData();
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setEditItemError((err as any).response?.data?.message || (err as any).message || 'Failed to update dish');
    } finally {
      setIsSavingEditItem(false);
    }
  };

  // Service Area Handlers
  const handleAddServiceArea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAreaIdToAdd) {
      setAddAreaError('Please select a rural cluster / service area.');
      return;
    }
    setAddAreaLoading(true);
    setAddAreaError(null);
    try {
      const res = await addRestaurantServiceAreaApi({
        serviceAreaId: selectedAreaIdToAdd,
        deliveryFeeOverride: addAreaFeeOverride !== '' ? Number(addAreaFeeOverride) : null,
        minOrderAmount: addAreaMinOrder !== '' ? Number(addAreaMinOrder) : null,
        estimatedDeliveryMinutes: addAreaEstMinutes ? Number(addAreaEstMinutes) : 45,
      });
      if (res.success) {
        setIsAddingServiceArea(false);
        setSelectedAreaIdToAdd('');
        setAddAreaFeeOverride('');
        setAddAreaMinOrder('');
        setAddAreaEstMinutes(35);
        await fetchDashboardData();
      }
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setAddAreaError((err as any).response?.data?.message || (err as any).message || 'Failed to add service area');
    } finally {
      setAddAreaLoading(false);
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleOpenEditServiceArea = (area: any) => {
    setEditingServiceArea(area);
    setEditAreaFeeOverride(area.deliveryFeeOverride !== null && area.deliveryFeeOverride !== undefined ? String(area.deliveryFeeOverride) : '');
    setEditAreaMinOrder(area.minOrderAmount !== null && area.minOrderAmount !== undefined ? String(area.minOrderAmount) : '');
    setEditAreaEstMinutes(area.estimatedDeliveryMinutes || 35);
    setEditAreaError(null);
  };

  const handleUpdateServiceArea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingServiceArea) return;
    setEditAreaLoading(true);
    setEditAreaError(null);
    try {
      const res = await updateRestaurantServiceAreaApi(editingServiceArea.id, {
        deliveryFeeOverride: editAreaFeeOverride !== '' ? Number(editAreaFeeOverride) : null,
        minOrderAmount: editAreaMinOrder !== '' ? Number(editAreaMinOrder) : null,
        estimatedDeliveryMinutes: editAreaEstMinutes ? Number(editAreaEstMinutes) : 45,
      });
      if (res.success) {
        setEditingServiceArea(null);
        await fetchDashboardData();
      }
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setEditAreaError((err as any).response?.data?.message || (err as any).message || 'Failed to update service area');
    } finally {
      setEditAreaLoading(false);
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleOpenRemoveServiceArea = (area: any) => {
    setRemovingServiceArea(area);
    setRemoveAreaError(null);
  };

  const handleRemoveServiceArea = async () => {
    if (!removingServiceArea) return;
    setRemoveAreaLoading(true);
    setRemoveAreaError(null);
    try {
      const res = await deleteRestaurantServiceAreaApi(removingServiceArea.id);
      if (res.success) {
        setRemovingServiceArea(null);
        await fetchDashboardData();
      }
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setRemoveAreaError((err as any).response?.data?.message || (err as any).message || 'Failed to remove service area');
    } finally {
      setRemoveAreaLoading(false);
    }
  };

  // 1. Unauthenticated State
  if (!isAuthenticated) {
    return (
      <div className="w-full max-w-lg mx-auto my-12 bg-[#FDFBF7] p-8 sm:p-10 rounded-3xl border border-stone-200 shadow-xl text-center space-y-6 animate-in fade-in">
        <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-800 flex items-center justify-center mx-auto border border-emerald-200 shadow-xs">
          <ChefHat className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-black text-stone-900 tracking-tight">Kitchen Portal Login</h2>
          <p className="text-xs sm:text-sm text-stone-600 font-medium leading-relaxed">
            Please log in with your authorized restaurant owner or kitchen chef account to manage live orders and menus.
          </p>
        </div>
        <button
          onClick={openLoginModal}
          className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-black text-sm py-3.5 px-6 rounded-2xl shadow-sm transition flex items-center justify-center space-x-2 cursor-pointer"
        >
          <span>Sign In to Kitchen Portal</span>
        </button>
      </div>
    );
  }

  // 2. Forbidden / Unauthorized Role State
  if (isForbidden || (user && !isAuthorizedRole)) {
    return (
      <div className="w-full max-w-xl mx-auto my-8 sm:my-12 bg-[#FDFBF7] p-7 sm:p-10 rounded-3xl border border-stone-200 shadow-xl text-center space-y-6 animate-in fade-in">
        <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-800 flex items-center justify-center mx-auto border border-amber-200 shadow-xs">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-black bg-amber-100 text-amber-900 border border-amber-200">
            <span>Restricted Portal Access</span>
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
            You don&apos;t have access to the Kitchen Portal with this account.
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 font-medium leading-relaxed max-w-md mx-auto">
            This dashboard is dedicated to authorized restaurant owners and kitchen chefs. You are currently signed in as{' '}
            <strong className="text-stone-900 font-bold">{user?.fullName || 'User'}</strong> with role{' '}
            <strong className="text-stone-900 font-bold font-mono">{user?.role}</strong> (+91 {user?.phoneNumber}).
          </p>
        </div>

        {/* Demo Mode Quick Sign-in Helpers */}
        {IS_DEMO_OTP_MODE && DEMO_ROLE_ACCOUNTS.RESTAURANT_OWNER.length > 0 && (
          <div className="p-4 bg-stone-50 border border-stone-200 rounded-2xl text-left space-y-2 shadow-2xs">
            <div className="flex items-center space-x-2 text-emerald-950 font-black text-xs">
              <Sparkles className="w-4 h-4 text-emerald-700" />
              <span>Authorized Demo Kitchen Accounts:</span>
            </div>
            <p className="text-[11px] text-stone-600 font-medium">
              Switch account to sign in with an authorized restaurant owner or chef profile:
            </p>
            <div className="flex flex-col gap-1.5 pt-1">
              {DEMO_ROLE_ACCOUNTS.RESTAURANT_OWNER.map((acc) => (
                <div
                  key={acc.phone}
                  className="px-3 py-2 bg-white rounded-xl border border-stone-200 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-black text-stone-900">{acc.label}</span>
                    <span className="text-stone-500 text-[10px] block">{acc.subLabel}</span>
                  </div>
                  <span className="font-mono font-bold text-emerald-800 text-[11px] bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-200">
                    +91 {acc.phone}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/?role=RESTAURANT_OWNER');
            }}
            className="flex-1 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs sm:text-sm py-3 px-4 rounded-2xl shadow-sm transition flex items-center justify-center space-x-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign In with Restaurant Account</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex-1 bg-stone-100 hover:bg-stone-200 text-stone-800 font-black text-xs sm:text-sm py-3 px-4 rounded-2xl border border-stone-200 transition flex items-center justify-center space-x-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Customer Home</span>
          </button>
        </div>
      </div>
    );
  }

  // 3. No Restaurant Linked State
  if (isNotFound) {
    return (
      <div className="w-full max-w-lg mx-auto my-12 bg-[#FDFBF7] p-8 sm:p-10 rounded-3xl border border-stone-200 shadow-xl text-center space-y-6 animate-in fade-in">
        <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-800 flex items-center justify-center mx-auto border border-amber-200 shadow-xs">
          <Store className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-black text-stone-900 tracking-tight">No Kitchen Linked</h2>
          <p className="text-xs sm:text-sm text-stone-600 font-medium leading-relaxed">
            No village restaurant or home kitchen is currently linked with your account (+91 {user?.phoneNumber}).
            Please contact GramSetu Operations or sign in with an active kitchen owner account.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/?role=RESTAURANT_OWNER');
            }}
            className="flex-1 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs py-3 px-4 rounded-2xl shadow-sm transition cursor-pointer"
          >
            Switch Account
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex-1 bg-stone-100 hover:bg-stone-200 text-stone-800 font-black text-xs py-3 px-4 rounded-2xl border border-stone-200 transition cursor-pointer"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  // 4. Loading State
  if (loading) {
    return (
      <div className="py-24 text-center space-y-4">
        <div className="w-10 h-10 border-3 border-emerald-700 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs sm:text-sm font-black text-stone-700">Connecting to GramSetu Kitchen Operations...</p>
      </div>
    );
  }

  // Helper metrics derivation
  const pendingOrders = orders.filter((o) => o.status === 'PLACED');
  const preparingOrders = orders.filter((o) => o.status === 'ACCEPTED' || o.status === 'PREPARING');
  const readyOrders = orders.filter((o) => o.status === 'READY_FOR_PICKUP');
  const completedOrders = orders.filter((o) => o.status === 'DELIVERED');
  const activeOrdersCount = pendingOrders.length + preparingOrders.length + readyOrders.length;

  const navItems = [
    {
      id: 'OVERVIEW' as DashboardSection,
      label: isMarathi ? 'किचन आढावा' : isHindi ? 'रसोई अवलोकन' : 'Kitchen Overview',
      icon: Store,
      badge: null,
    },
    {
      id: 'ORDERS' as DashboardSection,
      label: isMarathi ? 'लाईव्ह ऑर्डर्स' : isHindi ? 'लाइव ऑर्डर' : 'Incoming Orders',
      icon: Flame,
      badge: pendingOrders.length > 0 ? pendingOrders.length : null,
      badgeColor: 'bg-amber-600 text-white',
    },
    {
      id: 'HISTORY' as DashboardSection,
      label: isMarathi ? 'ऑर्डर इतिहास' : isHindi ? 'ऑर्डर इतिहास' : 'Order History',
      icon: History,
      badge: completedOrders.length > 0 ? completedOrders.length : null,
      badgeColor: 'bg-stone-200 text-stone-800',
    },
    {
      id: 'MENU' as DashboardSection,
      label: isMarathi ? 'मेनू व्यवस्थापन' : isHindi ? 'मेनू प्रबंधन' : 'Menu Management',
      icon: UtensilsCrossed,
      badge: restaurant?.categories?.reduce((acc, c) => acc + (c.items?.length || 0), 0) || null,
      badgeColor: 'bg-emerald-100 text-emerald-900',
    },
    {
      id: 'DETAILS' as DashboardSection,
      label: isMarathi ? 'भोजनालयाची माहिती' : isHindi ? 'रेस्तरां विवरण' : 'Restaurant Details',
      icon: Building2,
      badge: null,
    },
    {
      id: 'SERVICE_AREAS' as DashboardSection,
      label: isMarathi ? 'सेवा क्षेत्र व गावे' : isHindi ? 'सेवा क्षेत्र और गांव' : 'Service Areas',
      icon: MapPin,
      badge: restaurant?.servedVillages?.length || null,
      badgeColor: 'bg-stone-100 text-stone-700',
    },
    {
      id: 'EARNINGS' as DashboardSection,
      label: isMarathi ? 'कमाई व हिशोब' : isHindi ? 'कमाई और भुगतान' : 'Earnings & Payouts',
      icon: IndianRupee,
      badge: null,
    },
  ];

  const getSectionTitle = () => {
    switch (activeSection) {
      case 'OVERVIEW':
        return {
          title: isMarathi ? 'किचन ऑपरेशन्स आढावा' : isHindi ? 'रसोई संचालन अवलोकन' : 'Kitchen Operations Overview',
          subtitle: isMarathi ? 'आजच्या लाईव्ह ऑर्डर्स, किचन मेट्रिक्स आणि जलद क्रिया.' : 'Live order status, kitchen metrics, and quick actions for today.',
        };
      case 'ORDERS':
        return {
          title: isMarathi ? 'लाईव्ह आणि प्रलंबित ऑर्डर्स' : isHindi ? 'लाइव और लंबित ऑर्डर' : 'Incoming & Active Orders Queue',
          subtitle: isMarathi ? 'नवीन ऑर्डर्स स्वीकारा, तयारीची वेळ ठरवा आणि पॅक करा.' : 'Accept incoming meal requests, set cooking times, and package food for pickup.',
        };
      case 'HISTORY':
        return {
          title: isMarathi ? 'पूर्ण झालेल्या ऑर्डर्सचा इतिहास' : isHindi ? 'पूर्ण ऑर्डर का इतिहास' : 'Kitchen Order History',
          subtitle: isMarathi ? 'डिलिव्हर केलेल्या सर्व ऑर्डर्स आणि तपशील.' : 'Log of delivered, completed, and closed orders with payout details.',
        };
      case 'MENU':
        return {
          title: isMarathi ? 'मेनू आणि पदार्थ व्यवस्थापन' : isHindi ? 'मेनू और व्यंजन प्रबंधन' : 'Menu & Dishes Catalog',
          subtitle: isMarathi ? 'नवीन पदार्थ जोडा, किमती निश्चित करा आणि फोटो अपलोड करा.' : 'Add categories, set prices, mark items in stock, and update local dish names.',
        };
      case 'DETAILS':
        return {
          title: isMarathi ? 'भोजनालयाची प्रोफाइल आणि माहिती' : isHindi ? 'रेस्तरां प्रोफ़ाइल और जानकारी' : 'Restaurant Profile & Kitchen Info',
          subtitle: isMarathi ? 'वेळा, पत्ता, संपर्काची माहिती आणि इतर तपशील.' : 'Operating timings, landmark address, business type, and pure-veg certification.',
        };
      case 'SERVICE_AREAS':
        return {
          title: isMarathi ? 'सेवा दिली जाणारी गावे' : isHindi ? 'सेवा वाले ग्रामीण गांव' : 'Rural Service Areas & Cluster Villages',
          subtitle: isMarathi ? 'ज्या गावांमधील ग्राहक तुमच्या किचनमधून ऑर्डर करू शकतात.' : 'Villages in your local cluster that can discover and order from your kitchen.',
        };
      case 'EARNINGS':
        return {
          title: isMarathi ? 'कमाई आणि पेआउट्स' : isHindi ? 'कमाई और भुगतान' : 'Earnings & Platform Settlement',
          subtitle: isMarathi ? 'एकूण विक्री, प्लॅटफॉर्म कमिशन आणि निव्वळ बँक खात्यात मिळणारी रक्कम.' : 'Gross food sales, platform commission breakdown, and net kitchen payouts.',
        };
    }
  };

  const headerInfo = getSectionTitle();

  return (
    <div className="w-full min-h-screen flex flex-col lg:flex-row relative text-stone-900 bg-stone-50/40">
      {/* ========================================================================= */}
      {/* 1. FIXED DESKTOP SIDEBAR NAVIGATION */}
      {/* ========================================================================= */}
      <aside className="hidden lg:flex lg:flex-col lg:justify-between lg:fixed lg:top-0 lg:bottom-0 lg:left-0 lg:w-72 lg:z-30 lg:overflow-y-auto bg-[#FDFBF7] border-r border-stone-200/90 p-5 space-y-5">
        <div className="space-y-5">
          {/* Brand & Kitchen Header */}
          <div className="pb-4 border-b border-stone-200/70 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-700 text-white flex items-center justify-center font-black text-lg shadow-sm shadow-emerald-700/20">
                🌾
              </div>
              <div>
                <div className="font-black text-base tracking-tight text-stone-900 leading-tight">
                  Gram<span className="text-emerald-700">Setu</span>
                </div>
                <div className="text-[10px] uppercase font-extrabold text-stone-500 tracking-wider">
                  Kitchen Portal
                </div>
              </div>
            </div>

            <span
              className={`w-2.5 h-2.5 rounded-full ${
                restaurant?.isOpen ? 'bg-emerald-500 shadow-xs shadow-emerald-500/50' : 'bg-red-500'
              }`}
              title={restaurant?.isOpen ? 'Kitchen Open' : 'Kitchen Closed'}
            />
          </div>

          {/* Restaurant Quick Badge */}
          <div className="bg-white p-3 rounded-2xl border border-stone-200/80 shadow-2xs space-y-1">
            <div className="text-[10px] uppercase font-bold text-stone-600 tracking-wider flex items-center justify-between">
              <span>Your Kitchen</span>
              <span className="font-mono text-[9px] text-emerald-800 font-bold bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-100">
                {restaurant?.businessType?.replace(/_/g, ' ') || 'RESTAURANT'}
              </span>
            </div>
            <div className="font-black text-sm text-stone-900 truncate">
              {restaurant?.name || 'Village Kitchen'}
            </div>
            <div className="text-[11px] text-stone-600 flex items-center space-x-1 truncate">
              <MapPin className="w-3 h-3 text-emerald-700 flex-shrink-0" />
              <span className="truncate">{restaurant?.village?.name || 'Local Village'}</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition cursor-pointer text-left ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-900 border border-emerald-200/80 shadow-2xs'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100/80 border border-transparent'
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <Icon
                      className={`w-4 h-4 ${isActive ? 'text-emerald-700 stroke-[2.5]' : 'text-stone-400'}`}
                    />
                    <span className={isActive ? 'font-black' : 'font-bold'}>{item.label}</span>
                  </div>

                  {item.badge !== null && item.badge !== undefined && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                        item.badgeColor || (isActive ? 'bg-emerald-700 text-white' : 'bg-stone-200 text-stone-700')
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Account & Actions Footer */}
        <div className="pt-4 border-t border-stone-200/70 space-y-2 text-xs">
          <div className="px-2 py-1 flex items-center justify-between">
            <div className="space-y-0.5">
              <div className="font-bold text-stone-900 truncate">{user?.fullName || 'Kitchen Chef'}</div>
              <div className="text-[10px] text-stone-500 font-mono">+91 {user?.phoneNumber}</div>
            </div>
            <span className="text-[9px] uppercase font-extrabold px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 border border-stone-200">
              {user?.role === 'RESTAURANT_STAFF' ? 'Chef' : 'Owner'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/?role=RESTAURANT_OWNER');
            }}
            className="w-full py-2 px-3 bg-white hover:bg-stone-100 text-stone-700 rounded-xl border border-stone-200 text-[11px] font-bold transition flex items-center justify-center space-x-1.5 cursor-pointer shadow-2xs"
          >
            <LogOut className="w-3.5 h-3.5 text-stone-500" />
            <span>Switch Account / Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile/Tablet Horizontal Scrollable Tab Navigation Bar */}
      <div className="lg:hidden w-full bg-[#FDFBF7] border-b border-stone-200/90 p-3 overflow-x-auto flex items-center space-x-2 sticky top-0 z-20 shadow-xs">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveSection(item.id)}
              className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer flex-shrink-0 ${
                isActive
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'bg-white text-stone-700 hover:bg-stone-100 border border-stone-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
              {item.badge !== null && item.badge !== undefined && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[9px] font-black ${
                    isActive ? 'bg-white/20 text-white' : 'bg-stone-200 text-stone-800'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* 2. MAIN DASHBOARD CONTENT AREA */}
      {/* ========================================================================= */}
      <div className="flex-1 lg:ml-72 w-full min-w-0 p-4 sm:p-6 lg:p-7 space-y-6 pb-24 sm:pb-12">
        {/* Section Header Card (Rendered only on non-Overview tabs: Incoming Orders, Menu, Details, etc.) */}
        {activeSection !== 'OVERVIEW' && (
          <header className="bg-[#FDFBF7] rounded-3xl p-5 sm:p-6 border border-stone-200/90 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in fade-in duration-200">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <BackButton
                  onClick={() => setActiveSection('OVERVIEW')}
                  label={isMarathi ? 'डॅशबोर्ड' : 'Dashboard'}
                />
                <h1 className="text-xl sm:text-2xl font-black text-stone-900 tracking-tight ml-1">
                  {headerInfo.title}
                </h1>
              </div>
              <p className="text-xs text-stone-600 font-medium leading-relaxed max-w-xl">
                {headerInfo.subtitle}
              </p>
            </div>

            {/* Header Controls: Refresh & Kitchen Open/Close Status */}
            <div className="flex items-center space-x-2.5 flex-shrink-0">
              <button
                type="button"
                onClick={() => fetchDashboardData(true)}
                disabled={refreshing}
                className="p-2.5 bg-white hover:bg-stone-100 text-stone-700 rounded-2xl border border-stone-200 transition cursor-pointer flex items-center space-x-1.5 text-xs font-bold shadow-2xs"
                title="Refresh Data"
              >
                <RefreshCw
                  className={`w-4 h-4 text-stone-600 ${refreshing ? 'animate-spin text-emerald-700' : ''}`}
                />
                <span className="hidden sm:inline">Refresh</span>
              </button>

              {/* Kitchen Open/Close Toggle */}
              <button
                type="button"
                onClick={handleToggleOpen}
                className={`flex items-center space-x-2 px-4 py-2.5 rounded-2xl text-xs font-black transition shadow-xs cursor-pointer ${
                  restaurant?.isOpen
                    ? 'bg-emerald-700 text-white hover:bg-emerald-800 shadow-emerald-700/20'
                    : 'bg-stone-800 text-white hover:bg-stone-900 shadow-stone-800/20'
                }`}
              >
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    restaurant?.isOpen ? 'bg-emerald-300 animate-pulse' : 'bg-red-400'
                  }`}
                />
                <span>
                  {restaurant?.isOpen
                    ? (isMarathi ? 'किचन सुरू आहे' : isHindi ? 'रसोई खुली है' : 'Kitchen OPEN')
                    : (isMarathi ? 'किचन बंद आहे' : isHindi ? 'रसोई बंद है' : 'Kitchen CLOSED')}
                </span>
              </button>
            </div>
          </header>
        )}

        {/* Global Error Banner (if any) */}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 text-xs text-red-800 font-bold rounded-2xl flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <XCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => fetchDashboardData(true)}
              className="underline text-red-900 hover:text-red-950 font-black cursor-pointer"
            >
              {isMarathi ? 'पुन्हा प्रयत्न करा' : 'Retry'}
            </button>
          </div>
        )}

        {/* ======================================================================= */}
        {/* SECTION A: OVERVIEW / DASHBOARD HOME */}
        {/* ======================================================================= */}
        {activeSection === 'OVERVIEW' && (
          <div className="space-y-6">
            {/* Redesigned Hero Card with Dynamic Cooking Animation & Integrated Kitchen Toggle */}
            <div className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-amber-950 text-white rounded-3xl p-6 sm:p-7 lg:p-8 shadow-xl shadow-emerald-950/15 border border-emerald-800/60 relative overflow-hidden">
              {/* Warm Ambient Glows */}
              <div className="absolute right-0 top-0 w-80 h-80 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-500/20 rounded-full blur-2xl pointer-events-none" />

              <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6">
                {/* Left Column: Heading, Supporting text, Cluster Badges & Kitchen Toggle */}
                <div className="space-y-4 max-w-xl text-center lg:text-left w-full">
                  {/* Top Bar inside card: Brand Chip + Refresh & Kitchen Toggle */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[11px] font-black bg-emerald-800/80 text-amber-300 backdrop-blur-xs border border-emerald-600/40 shadow-xs">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      <span>{isMarathi ? 'ग्रामसेतू किचन व्यवस्थापन' : isHindi ? 'ग्रामसेतु रसोई संचालन' : 'GramSetu Kitchen Operations'}</span>
                    </span>

                    <div className="flex items-center space-x-2">
                      <button
                        type="button"
                        onClick={() => fetchDashboardData(true)}
                        disabled={refreshing}
                        className="p-2 bg-emerald-900/90 hover:bg-emerald-800 text-emerald-200 rounded-xl border border-emerald-700/80 transition cursor-pointer flex items-center space-x-1 text-xs font-bold shadow-xs"
                        title={isMarathi ? 'ताजे करा' : 'Refresh Orders & Status'}
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-amber-300' : ''}`}
                        />
                        <span className="hidden sm:inline text-[11px]">{isMarathi ? 'रिफ्रेश' : 'Refresh'}</span>
                      </button>

                      {/* Kitchen Open / Closed Toggle Button */}
                      <button
                        type="button"
                        onClick={handleToggleOpen}
                        className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-black transition shadow-xs cursor-pointer ${
                          restaurant?.isOpen
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-400/50 shadow-emerald-900/40'
                            : 'bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-600/50'
                        }`}
                      >
                        <span
                          className={`w-2.5 h-2.5 rounded-full ${
                            restaurant?.isOpen ? 'bg-emerald-200 animate-pulse' : 'bg-red-400'
                          }`}
                        />
                        <span>
                          {restaurant?.isOpen
                            ? (isMarathi ? 'किचन सुरू आहे' : isHindi ? 'रसोई खुली है' : 'Kitchen OPEN')
                            : (isMarathi ? 'किचन बंद आहे' : isHindi ? 'रसोई बंद है' : 'Kitchen CLOSED')}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Main Hero Headings */}
                  <div className="space-y-1.5">
                    <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white leading-tight">
                      {isMarathi ? (
                        <>तुमचे किचन, <span className="text-amber-400">सुरळीत व्यवस्थापन.</span></>
                      ) : isHindi ? (
                        <>आपकी रसोई, <span className="text-amber-400">सुचारू संचालन।</span></>
                      ) : (
                        <>Your kitchen, <span className="text-amber-400">running smoothly.</span></>
                      )}
                    </h2>
                    <p className="text-xs sm:text-sm text-emerald-100/90 font-medium leading-relaxed">
                      {isMarathi
                        ? 'नवीन ऑर्डर्स स्वीकारा, स्वादिष्ट जेवण बनवा आणि गावागावात वेळेवर गरमागरम डिलिव्हरी पोहोचवा.'
                        : isHindi
                        ? 'आने वाले ऑर्डर स्वीकारें, स्वादिष्ट भोजन तैयार करें और समय पर गर्म डिलीवरी सुनिश्चित करें।'
                        : 'Manage incoming village food orders, prepare authentic meals, and ensure hot deliveries reach customers across your cluster.'}
                    </p>
                  </div>

                  {/* Cluster Context Badges */}
                  <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-1 text-xs font-bold">
                    <div className="bg-emerald-900/80 px-3 py-1.5 rounded-xl border border-emerald-700/60 text-emerald-200 flex items-center space-x-1.5 shadow-2xs">
                      <MapPin className="w-3.5 h-3.5 text-amber-400" />
                      <span>{isMarathi ? 'स्थानिक केंद्र: ' : isHindi ? 'केंद्र: ' : 'Cluster: '}{restaurant?.village?.name || 'Local Village'}</span>
                    </div>

                    <div className="bg-emerald-900/80 px-3 py-1.5 rounded-xl border border-emerald-700/60 text-emerald-200 flex items-center space-x-1.5 shadow-2xs">
                      <Timer className="w-3.5 h-3.5 text-amber-400" />
                      <span>
                        {isMarathi
                          ? `${activeOrdersCount} सक्रिय ऑर्डर्स चालू आहेत`
                          : isHindi
                          ? `${activeOrdersCount} सक्रिय ऑर्डर प्रगति पर हैं`
                          : `${activeOrdersCount} active orders in progress`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Column: Dynamic Cooking Animation (Tossing Pan, Flying Veggies, Sizzling Flames) */}
                <div className="w-full lg:w-auto flex-shrink-0 flex items-center justify-center relative">
                  <div className="w-64 sm:w-72 lg:w-80 relative select-none">
                    <CookingHeroAnimation className="w-full h-auto drop-shadow-2xl" />

                    {/* Live Sizzle Badge */}
                    <div className="absolute -top-1 right-2 bg-amber-400/95 backdrop-blur-md text-stone-950 px-2.5 py-0.5 rounded-lg shadow-md border border-amber-300 text-[10px] font-black flex items-center space-x-1">
                      <span>🔥</span>
                      <span>{isMarathi ? 'लाईव्ह किचन' : isHindi ? 'लाइव रसोई' : 'Live Kitchen'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Kitchen Performance Summary Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 text-xs">
              {/* Card 1: Incoming */}
              <div className="bg-[#FDFBF7] p-4 sm:p-5 rounded-3xl border border-stone-200/90 shadow-2xs space-y-2 flex flex-col justify-between hover:border-amber-400 transition">
                <div className="flex items-center justify-between text-stone-500 font-extrabold text-[11px] uppercase tracking-wider">
                  <span>New Orders</span>
                  <div className="w-7 h-7 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                    <Clock className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-stone-900">
                  {metrics?.pendingOrders || pendingOrders.length}
                </div>
                <div className="text-[11px] text-amber-700 font-bold">
                  {pendingOrders.length > 0 ? 'Requires quick response' : 'Queue is clear'}
                </div>
              </div>

              {/* Card 2: In Preparation */}
              <div className="bg-[#FDFBF7] p-4 sm:p-5 rounded-3xl border border-stone-200/90 shadow-2xs space-y-2 flex flex-col justify-between hover:border-amber-400 transition">
                <div className="flex items-center justify-between text-stone-500 font-extrabold text-[11px] uppercase tracking-wider">
                  <span>Cooking</span>
                  <div className="w-7 h-7 rounded-xl bg-orange-50 text-orange-700 flex items-center justify-center">
                    <Flame className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-stone-900">
                  {metrics?.preparingOrders || preparingOrders.length}
                </div>
                <div className="text-[11px] text-stone-500 font-medium">In kitchen preparation</div>
              </div>

              {/* Card 3: Ready for Pickup */}
              <div className="bg-[#FDFBF7] p-4 sm:p-5 rounded-3xl border border-stone-200/90 shadow-2xs space-y-2 flex flex-col justify-between hover:border-blue-400 transition">
                <div className="flex items-center justify-between text-stone-500 font-extrabold text-[11px] uppercase tracking-wider">
                  <span>Ready</span>
                  <div className="w-7 h-7 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                    <Package className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-stone-900">
                  {metrics?.readyOrders || readyOrders.length}
                </div>
                <div className="text-[11px] text-stone-500 font-medium">Waiting for pickup</div>
              </div>

              {/* Card 4: Completed Today */}
              <div className="bg-[#FDFBF7] p-4 sm:p-5 rounded-3xl border border-stone-200/90 shadow-2xs space-y-2 flex flex-col justify-between hover:border-emerald-400 transition">
                <div className="flex items-center justify-between text-stone-500 font-extrabold text-[11px] uppercase tracking-wider">
                  <span>Completed</span>
                  <div className="w-7 h-7 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-stone-900">
                  {metrics?.todayOrders || completedOrders.length}
                </div>
                <div className="text-[11px] text-emerald-700 font-bold">Fulfilled orders today</div>
              </div>

              {/* Card 5: Today's Revenue */}
              <div className="bg-[#FDFBF7] p-4 sm:p-5 rounded-3xl border border-stone-200/90 shadow-2xs space-y-2 flex flex-col justify-between hover:border-emerald-400 transition col-span-2 sm:col-span-1">
                <div className="flex items-center justify-between text-stone-500 font-extrabold text-[11px] uppercase tracking-wider">
                  <span>Revenue</span>
                  <div className="w-7 h-7 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                    <IndianRupee className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-emerald-800">
                  ₹{metrics?.todayRevenue || 0}
                </div>
                <div className="text-[11px] text-stone-500 font-medium">Net kitchen payout</div>
              </div>
            </div>

            {/* Live Incoming Orders Highlight Preview */}
            <div className="bg-[#FDFBF7] p-6 rounded-3xl border border-stone-200/90 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <h3 className="text-base font-black text-stone-900 flex items-center space-x-2">
                    <Flame className="w-4 h-4 text-amber-600" />
                    <span>Active Orders Live Feed</span>
                  </h3>
                  <p className="text-xs text-stone-500 font-medium">
                    Orders currently in queue, cooking, or awaiting partner pickup.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveSection('ORDERS')}
                  className="inline-flex items-center space-x-1 text-xs font-black text-emerald-800 hover:text-emerald-950 transition cursor-pointer"
                >
                  <span>View Full Order Queue</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {orders.filter((o) => o.status !== 'DELIVERED' && o.status !== 'REJECTED').length === 0 ? (
                <div className="py-10 bg-white rounded-2xl border border-stone-200/80 text-center space-y-2">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
                    <CheckCircle className="w-5 h-5" />
                  </div>
                  <div className="font-bold text-sm text-stone-800">All caught up!</div>
                  <p className="text-xs text-stone-500 max-w-xs mx-auto">
                    No active pending orders right now. New customer meal requests will notify and appear here automatically.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                  {orders
                    .filter((o) => o.status !== 'DELIVERED' && o.status !== 'REJECTED')
                    .slice(0, 4)
                    .map((order) => (
                      <div
                        key={order.id}
                        className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200 space-y-3 shadow-2xs hover:border-emerald-300 transition flex flex-col justify-between"
                      >
                        <div className="space-y-2">
                          <div className="flex items-start justify-between">
                            <div>
                              <span className="font-black text-sm text-stone-900">
                                Order #{order.orderNumber}
                              </span>
                              <div className="text-xs text-stone-500 font-medium">
                                Delivering to: <strong className="text-stone-800">{order.deliveryAddress?.village?.name}</strong> • {order.deliveryAddress?.landmark}
                              </div>
                            </div>

                            <span
                              className={`text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                                order.status === 'PLACED'
                                  ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                  : order.status === 'ACCEPTED' || order.status === 'PREPARING'
                                  ? 'bg-orange-100 text-orange-900 border border-orange-300'
                                  : 'bg-blue-100 text-blue-900 border border-blue-300'
                              }`}
                            >
                              {order.status.replace(/_/g, ' ')}
                            </span>
                          </div>

                          <div className="bg-stone-50 p-2.5 rounded-xl text-xs space-y-1 text-stone-700">
                            {order.orderItems.map((item) => (
                              <div key={item.id} className="flex justify-between font-bold">
                                <span>{item.quantity} × {item.itemName}</span>
                                <span className="font-medium text-stone-500">₹{Number(item.subtotal)}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="pt-2 flex items-center justify-between border-t border-stone-100 text-xs">
                          <div className="text-stone-500">
                            Payout: <strong className="text-emerald-800 font-black">₹{Number(order.restaurantEarning)}</strong>
                          </div>

                          {/* Quick Action Button */}
                          {order.status === 'PLACED' && (
                            <button
                              type="button"
                              onClick={() => handleAcceptOrder(order.id)}
                              className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-black rounded-xl text-xs transition cursor-pointer shadow-2xs"
                            >
                              Accept Order
                            </button>
                          )}
                          {order.status === 'ACCEPTED' && (
                            <button
                              type="button"
                              onClick={() => setPrepTimeModalOrderId(order.id)}
                              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-black rounded-xl text-xs transition cursor-pointer shadow-2xs"
                            >
                              Start Cooking
                            </button>
                          )}
                          {order.status === 'PREPARING' && (
                            <button
                              type="button"
                              onClick={() => handleMarkReady(order.id)}
                              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-xl text-xs transition cursor-pointer shadow-2xs"
                            >
                              Mark Ready
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================================= */}
        {/* SECTION B: INCOMING ORDERS QUEUE */}
        {/* ======================================================================= */}
        {activeSection === 'ORDERS' && (
          <div className="space-y-4">
            {/* Status Filter Tabs */}
            <div className="flex items-center space-x-2 overflow-x-auto pb-1 text-xs">
              {[
                { id: 'ALL', label: 'All Orders' },
                { id: 'PLACED', label: 'New / Incoming' },
                { id: 'ACCEPTED', label: 'Accepted' },
                { id: 'PREPARING', label: 'In Cooking' },
                { id: 'READY_FOR_PICKUP', label: 'Ready for Pickup' },
                { id: 'DELIVERED', label: 'Delivered' },
                { id: 'REJECTED', label: 'Rejected' },
              ].map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setOrderStatusFilter(st.id)}
                  className={`px-3.5 py-2 rounded-2xl font-bold whitespace-nowrap transition cursor-pointer ${
                    orderStatusFilter === st.id
                      ? 'bg-emerald-800 text-white shadow-xs font-black'
                      : 'bg-[#FDFBF7] text-stone-700 border border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            {orders.length === 0 ? (
              <div className="bg-[#FDFBF7] p-12 rounded-3xl border border-stone-200 text-center space-y-3 shadow-sm">
                <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto border border-amber-200">
                  <Package className="w-7 h-7" />
                </div>
                <h3 className="text-base font-black text-stone-900">No orders in this queue</h3>
                <p className="text-xs text-stone-500 max-w-sm mx-auto">
                  Orders placed by rural customers in your cluster will appear here with live preparation controls.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-[#FDFBF7] rounded-3xl p-5 sm:p-6 border border-stone-200 shadow-sm space-y-4 flex flex-col justify-between hover:border-emerald-300 transition"
                  >
                    <div className="space-y-3">
                      {/* Top Bar: ID, Time, Status */}
                      <div className="flex items-start justify-between border-b border-stone-200/70 pb-3 gap-2">
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-black text-stone-900 text-base tracking-tight">
                              Order #{order.orderNumber}
                            </span>
                            <span className="text-[11px] text-stone-500 font-bold bg-stone-100 px-2.5 py-0.5 rounded-lg">
                              {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="text-xs text-stone-600 font-medium mt-1">
                            Delivering to: <strong className="text-stone-900">{order.deliveryAddress?.village?.name || 'Village'}</strong> • {order.deliveryAddress?.landmark}
                          </p>
                        </div>

                        <span
                          className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider ${
                            order.status === 'PLACED'
                              ? 'bg-amber-100 text-amber-900 border border-amber-300 ring-2 ring-amber-200'
                              : order.status === 'ACCEPTED'
                              ? 'bg-yellow-100 text-yellow-900 border border-yellow-300'
                              : order.status === 'PREPARING'
                              ? 'bg-orange-100 text-orange-900 border border-orange-300'
                              : order.status === 'READY_FOR_PICKUP'
                              ? 'bg-blue-100 text-blue-900 border border-blue-300'
                              : order.status === 'DELIVERED'
                              ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                              : 'bg-red-100 text-red-900 border border-red-300'
                          }`}
                        >
                          {order.status.replace(/_/g, ' ')}
                        </span>
                      </div>

                      {/* Dishes List */}
                      <div className="bg-white p-4 rounded-2xl space-y-2 text-xs border border-stone-200/80 shadow-2xs">
                        {order.orderItems.map((item) => (
                          <div key={item.id} className="flex justify-between items-center text-stone-800">
                            <span className="font-black text-stone-900">
                              {item.quantity} × {item.itemName}
                            </span>
                            <span className="font-bold text-stone-600">₹{Number(item.subtotal)}</span>
                          </div>
                        ))}

                        {order.customerNotes && (
                          <div className="pt-2 text-[11px] text-amber-900 border-t border-stone-100 font-medium">
                            <strong className="font-black">Customer Note:</strong> {order.customerNotes}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Footer: Payout & State Machine Action Controls */}
                    <div className="pt-2 border-t border-stone-200/70 space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <div className="text-stone-500">
                          Subtotal: <strong className="text-stone-900 font-black">₹{Number(order.itemTotal)}</strong>
                        </div>
                        <div className="text-xs">
                          <span className="text-stone-500">Kitchen Payout: </span>
                          <span className="font-black text-emerald-800 text-sm">₹{Number(order.restaurantEarning)}</span>
                        </div>
                      </div>

                      {/* Operational Action Controls */}
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {order.status === 'PLACED' && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleRejectOrder(order.id)}
                              className="flex-1 px-3 py-2.5 border border-red-300 text-red-700 hover:bg-red-50 font-bold rounded-xl text-xs transition flex items-center justify-center space-x-1 cursor-pointer"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Reject</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAcceptOrder(order.id)}
                              className="flex-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-black rounded-xl text-xs transition flex items-center justify-center space-x-1.5 shadow-sm cursor-pointer"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Accept Order</span>
                            </button>
                          </>
                        )}

                        {order.status === 'ACCEPTED' && (
                          <button
                            type="button"
                            onClick={() => setPrepTimeModalOrderId(order.id)}
                            className="w-full px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-black rounded-xl text-xs transition flex items-center justify-center space-x-2 shadow-sm cursor-pointer"
                          >
                            <Flame className="w-4 h-4" />
                            <span>Start Cooking (Set Prep Time)</span>
                          </button>
                        )}

                        {order.status === 'PREPARING' && (
                          <button
                            type="button"
                            onClick={() => handleMarkReady(order.id)}
                            className="w-full px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-xl text-xs transition flex items-center justify-center space-x-2 shadow-sm cursor-pointer"
                          >
                            <Package className="w-4 h-4" />
                            <span>Food Packed • Ready for Pickup</span>
                          </button>
                        )}

                        {order.status === 'READY_FOR_PICKUP' && (
                          <div className="w-full text-center text-xs font-bold text-blue-900 bg-blue-50 py-2.5 px-3 rounded-xl border border-blue-200">
                            Waiting for Delivery Partner Pickup
                          </div>
                        )}

                        {order.status === 'PICKED_UP' && (
                          <div className="w-full text-center text-xs font-bold text-purple-900 bg-purple-50 py-2.5 px-3 rounded-xl border border-purple-200">
                            Picked up by Delivery Partner
                          </div>
                        )}

                        {order.status === 'OUT_FOR_DELIVERY' && (
                          <div className="w-full text-center text-xs font-bold text-amber-900 bg-amber-50 py-2.5 px-3 rounded-xl border border-amber-200">
                            Out for Village Delivery
                          </div>
                        )}

                        {order.status === 'DELIVERED' && (
                          <div className="w-full text-center text-xs font-bold text-emerald-900 bg-emerald-50 py-2.5 px-3 rounded-xl border border-emerald-200">
                            ✓ Delivered Successfully
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ======================================================================= */}
        {/* SECTION C: ORDER HISTORY */}
        {/* ======================================================================= */}
        {activeSection === 'HISTORY' && (
          <div className="space-y-4">
            <div className="bg-[#FDFBF7] p-5 rounded-3xl border border-stone-200 shadow-sm flex items-center justify-between">
              <div>
                <h3 className="font-black text-base text-stone-900">Completed & Past Orders</h3>
                <p className="text-xs text-stone-500 font-medium">History of fulfilled customer orders and revenue settled.</p>
              </div>
              <span className="px-3 py-1 bg-stone-100 text-stone-700 rounded-xl text-xs font-black">
                {completedOrders.length} Fulfilled
              </span>
            </div>

            {completedOrders.length === 0 ? (
              <div className="bg-[#FDFBF7] p-12 rounded-3xl border border-stone-200 text-center space-y-2">
                <p className="text-sm font-bold text-stone-800">No completed orders in history yet.</p>
                <p className="text-xs text-stone-500">When you deliver orders to customers, they will be archived here.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {completedOrders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-[#FDFBF7] p-5 rounded-3xl border border-stone-200/90 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-black text-sm text-stone-900">Order #{order.orderNumber}</span>
                        <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          Delivered
                        </span>
                        <span className="text-stone-400">•</span>
                        <span className="text-stone-500">
                          {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <div className="text-stone-600">
                        {order.orderItems.map((i) => `${i.quantity}x ${i.itemName}`).join(', ')}
                      </div>
                      <div className="text-stone-500 text-[11px]">
                        Delivered to: {order.deliveryAddress?.village?.name} ({order.deliveryAddress?.landmark})
                      </div>
                    </div>

                    <div className="text-right sm:self-center">
                      <div className="text-stone-500 text-[11px]">Kitchen Payout</div>
                      <div className="text-base font-black text-emerald-800">₹{Number(order.restaurantEarning)}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ======================================================================= */}
        {/* SECTION D: MENU & ITEMS CATALOG */}
        {/* ======================================================================= */}
        {activeSection === 'MENU' && (() => {
          // Calculate filtered categories & items
          const filteredCategories = (restaurant?.categories || []).map((cat) => {
            const filteredItems = (cat.items || []).filter((item) => {
              // 1. Veg / Non-Veg filter
              if (menuFilter === 'VEG' && !item.isVeg) return false;
              if (menuFilter === 'NON_VEG' && item.isVeg) return false;

              // 2. Search query matching name, localName, description
              if (menuSearch.trim()) {
                const q = menuSearch.trim().toLowerCase();
                const matchName = item.name?.toLowerCase().includes(q);
                const matchLocal = item.localName?.toLowerCase().includes(q);
                const matchDesc = item.description?.toLowerCase().includes(q);
                if (!matchName && !matchLocal && !matchDesc) return false;
              }

              return true;
            });

            return {
              ...cat,
              items: filteredItems,
            };
          });

          const totalVisibleDishes = filteredCategories.reduce((acc, cat) => acc + (cat.items?.length || 0), 0);
          const totalOriginalDishes = (restaurant?.categories || []).reduce((acc, cat) => acc + (cat.items?.length || 0), 0);
          const vegCount = (restaurant?.categories || []).reduce((acc, cat) => acc + (cat.items?.filter(i => i.isVeg).length || 0), 0);
          const nonVegCount = (restaurant?.categories || []).reduce((acc, cat) => acc + (cat.items?.filter(i => !i.isVeg).length || 0), 0);

          return (
            <div className="space-y-6">
              {/* Menu Header Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FDFBF7] p-5 rounded-3xl border border-stone-200 shadow-2xs">
                <div>
                  <div className="flex items-center space-x-2">
                    <h2 className="text-base font-black text-stone-900">Dishes & Menu Catalog</h2>
                    <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-800 text-[11px] font-black rounded-full border border-emerald-200">
                      {totalOriginalDishes} Total Dishes
                    </span>
                  </div>
                  <p className="text-xs text-stone-500 font-medium mt-0.5">
                    Filter by food preference, search recipes, update prices, and manage stock in real time.
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingCategory(true)}
                    className="bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-black px-3.5 py-2.5 rounded-xl transition flex items-center space-x-1.5 cursor-pointer shadow-2xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Category</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAddingItem(true)}
                    className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black px-4 py-2.5 rounded-xl transition flex items-center space-x-1.5 shadow-sm cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add New Dish</span>
                  </button>
                </div>
              </div>

              {/* SEARCH & VEG/NON-VEG FILTER CONTROLS BAR */}
              <div className="bg-[#FDFBF7] p-4 sm:p-5 rounded-3xl border border-stone-200 shadow-2xs space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  {/* Veg / Non-Veg Pill Filter Buttons */}
                  <div className="flex items-center space-x-2 overflow-x-auto pb-1 sm:pb-0">
                    <button
                      type="button"
                      onClick={() => setMenuFilter('ALL')}
                      className={`px-4 py-2 rounded-2xl text-xs font-black transition cursor-pointer flex items-center space-x-1.5 whitespace-nowrap ${
                        menuFilter === 'ALL'
                          ? 'bg-emerald-800 text-white shadow-xs ring-2 ring-emerald-700/20'
                          : 'bg-white text-stone-700 border border-stone-200 hover:bg-stone-100'
                      }`}
                    >
                      <span>All Dishes</span>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                        menuFilter === 'ALL' ? 'bg-white/20 text-white' : 'bg-stone-100 text-stone-600'
                      }`}>
                        {totalOriginalDishes}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setMenuFilter('VEG')}
                      className={`px-4 py-2 rounded-2xl text-xs font-black transition cursor-pointer flex items-center space-x-1.5 whitespace-nowrap ${
                        menuFilter === 'VEG'
                          ? 'bg-emerald-700 text-white shadow-xs ring-2 ring-emerald-600/30'
                          : 'bg-white text-stone-700 border border-stone-200 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-200'
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border border-white inline-block"></span>
                      <span>Veg Only</span>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                        menuFilter === 'VEG' ? 'bg-white/20 text-white' : 'bg-emerald-50 text-emerald-800'
                      }`}>
                        {vegCount}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setMenuFilter('NON_VEG')}
                      className={`px-4 py-2 rounded-2xl text-xs font-black transition cursor-pointer flex items-center space-x-1.5 whitespace-nowrap ${
                        menuFilter === 'NON_VEG'
                          ? 'bg-red-700 text-white shadow-xs ring-2 ring-red-600/30'
                          : 'bg-white text-stone-700 border border-stone-200 hover:bg-red-50 hover:text-red-800 hover:border-red-200'
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-red-500 border border-white inline-block"></span>
                      <span>Non-Veg Only</span>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                        menuFilter === 'NON_VEG' ? 'bg-white/20 text-white' : 'bg-red-50 text-red-800'
                      }`}>
                        {nonVegCount}
                      </span>
                    </button>
                  </div>

                  {/* Search Bar with clear control */}
                  <div className="relative flex-1 md:max-w-md">
                    <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      placeholder="Search dish name, मराठी name, or ingredients..."
                      value={menuSearch}
                      onChange={(e) => setMenuSearch(e.target.value)}
                      className="w-full pl-10 pr-8 py-2 bg-white border border-stone-300 rounded-2xl text-xs font-bold text-stone-900 placeholder:text-stone-400 placeholder:font-medium focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700 focus:outline-none transition shadow-2xs"
                    />
                    {menuSearch && (
                      <button
                        type="button"
                        onClick={() => setMenuSearch('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-700 rounded-full hover:bg-stone-100 transition cursor-pointer"
                        title="Clear search"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Active Filter Indicator & Reset */}
                {(menuFilter !== 'ALL' || menuSearch.trim()) && (
                  <div className="flex items-center justify-between pt-2 border-t border-stone-200/70 text-xs">
                    <div className="text-stone-600 font-medium">
                      Showing <strong className="text-stone-900 font-black">{totalVisibleDishes}</strong> of {totalOriginalDishes} dishes
                      {menuFilter !== 'ALL' && <span> • {menuFilter === 'VEG' ? '🌱 Veg' : '🍗 Non-Veg'}</span>}
                      {menuSearch.trim() && <span> • Matching "{menuSearch}"</span>}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuFilter('ALL');
                        setMenuSearch('');
                      }}
                      className="text-emerald-700 hover:text-emerald-800 font-black text-xs hover:underline cursor-pointer flex items-center space-x-1"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Reset Filters</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Form: Add Category */}
              {isAddingCategory && (
                <form onSubmit={handleCreateCategory} className="bg-[#FDFBF7] p-5 rounded-3xl border border-emerald-200 space-y-4 shadow-sm animate-in fade-in">
                  <h3 className="text-xs font-black text-emerald-900 uppercase tracking-wider">Create New Menu Category</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">Category Name (English)</label>
                      <input
                        type="text"
                        placeholder="e.g. Maharashtrian Special Thali"
                        value={newCatName}
                        onChange={(e) => setNewCatName(e.target.value)}
                        className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-bold focus:border-emerald-700 focus:outline-none"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">Local Name (मराठी / हिन्दी)</label>
                      <input
                        type="text"
                        placeholder="e.g. गावरान स्पेशल थाळी"
                        value={newCatLocalName}
                        onChange={(e) => setNewCatLocalName(e.target.value)}
                        className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-bold focus:border-emerald-700 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end space-x-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsAddingCategory(false)}
                      className="px-4 py-2 text-xs font-bold text-stone-600 hover:bg-stone-100 rounded-xl cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-black rounded-xl text-xs shadow-xs cursor-pointer"
                    >
                      Save Category
                    </button>
                  </div>
                </form>
              )}

              {/* Form: Add Menu Item */}
              {isAddingItem && (
                <form onSubmit={handleCreateMenuItem} className="bg-[#FDFBF7] p-5 sm:p-6 rounded-3xl border border-emerald-200 space-y-4 shadow-sm animate-in fade-in">
                  <div className="flex items-center justify-between border-b border-stone-200/70 pb-3">
                    <h3 className="text-xs sm:text-sm font-black text-emerald-900 uppercase tracking-wider flex items-center space-x-2">
                      <Plus className="w-4 h-4 text-emerald-700" />
                      <span>Add New Dish / Menu Item</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddingItem(false);
                        handleRemoveDishPhoto();
                      }}
                      className="p-1 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-100 transition cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Photo Upload Zone */}
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold text-stone-700">Dish Photo</label>

                    {newItemImagePreview ? (
                      <div className="p-3 bg-white rounded-2xl border border-stone-300 flex items-center justify-between gap-4">
                        <div className="flex items-center space-x-3 min-w-0">
                          <img
                            src={newItemImagePreview}
                            alt="Dish preview"
                            className="w-16 h-16 rounded-xl object-cover border border-stone-200 shadow-2xs flex-shrink-0"
                          />
                          <div className="space-y-0.5 min-w-0">
                            <p className="text-xs font-bold text-stone-900 truncate">Photo selected</p>
                            <p className="text-[10px] text-emerald-700 font-semibold">✓ Ready to save with dish</p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2 flex-shrink-0">
                          <label className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-bold transition cursor-pointer border border-stone-300">
                            Change Photo
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              onChange={handlePhotoSelect}
                              className="hidden"
                            />
                          </label>
                          <button
                            type="button"
                            onClick={handleRemoveDishPhoto}
                            className="p-1.5 text-stone-400 hover:text-red-600 rounded-xl hover:bg-red-50 transition cursor-pointer"
                            title="Remove Photo"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDraggingPhoto(true);
                        }}
                        onDragLeave={() => setIsDraggingPhoto(false)}
                        onDrop={handlePhotoDrop}
                        className={`border-2 border-dashed rounded-2xl p-4 text-center transition cursor-pointer bg-white ${
                          isDraggingPhoto
                            ? 'border-emerald-600 bg-emerald-50/50'
                            : 'border-stone-300 hover:border-emerald-600 hover:bg-emerald-50/30'
                        }`}
                      >
                        <label className="cursor-pointer block space-y-1.5">
                          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto border border-emerald-100">
                            <UploadCloud className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-stone-900">
                              <span className="text-emerald-700 underline underline-offset-2">Click to upload dish photo</span> or drag and drop
                            </p>
                            <p className="text-[10px] text-stone-500 font-medium">JPEG, PNG, or WebP (Max 5 MB)</p>
                          </div>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handlePhotoSelect}
                            className="hidden"
                          />
                        </label>
                      </div>
                    )}

                    {dishPhotoError && (
                      <p className="text-xs text-red-600 font-bold flex items-center space-x-1">
                        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>{dishPhotoError}</span>
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">Category *</label>
                      <select
                        value={newItemCatId}
                        onChange={(e) => setNewItemCatId(e.target.value)}
                        className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-bold focus:border-emerald-700 focus:outline-none"
                        required
                      >
                        <option value="">-- Choose Category --</option>
                        {restaurant?.categories?.map((c: MenuCategory) => (
                          <option key={c.id} value={c.id}>
                            {c.name} {c.localName ? `(${c.localName})` : ''}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">Dish Name *</label>
                      <input
                        type="text"
                        placeholder="e.g. Pithla Bhakri Special"
                        value={newItemName}
                        onChange={(e) => setNewItemName(e.target.value)}
                        className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-bold focus:border-emerald-700 focus:outline-none"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">Local Name (मराठी / हिन्दी)</label>
                      <input
                        type="text"
                        placeholder="e.g. पिठलं भाकरी स्पेशल थाळी"
                        value={newItemLocalName}
                        onChange={(e) => setNewItemLocalName(e.target.value)}
                        className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-bold focus:border-emerald-700 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">Price (₹) *</label>
                      <input
                        type="number"
                        placeholder="120"
                        value={newItemPrice}
                        onChange={(e) => setNewItemPrice(Number(e.target.value))}
                        className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-bold focus:border-emerald-700 focus:outline-none"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">Estimated Prep Time (Mins)</label>
                      <input
                        type="number"
                        placeholder="15"
                        value={newItemPrepTime}
                        onChange={(e) => setNewItemPrepTime(Number(e.target.value))}
                        className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-bold focus:border-emerald-700 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">Food Preference</label>
                      <div className="flex items-center space-x-4 p-2.5 bg-white rounded-xl border border-stone-300 font-bold">
                        <label className="flex items-center space-x-1.5 cursor-pointer text-emerald-800">
                          <input
                            type="radio"
                            name="isVeg"
                            checked={newItemIsVeg}
                            onChange={() => setNewItemIsVeg(true)}
                          />
                          <span>Veg</span>
                        </label>
                        <label className="flex items-center space-x-1.5 cursor-pointer text-red-800">
                          <input
                            type="radio"
                            name="isVeg"
                            checked={!newItemIsVeg}
                            onChange={() => setNewItemIsVeg(false)}
                          />
                          <span>Non-Veg</span>
                        </label>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">Dish Description</label>
                    <textarea
                      placeholder="Describe accompaniments, e.g. 2 Jowar Bhakri, fresh Thecha, Onion..."
                      value={newItemDescription}
                      onChange={(e) => setNewItemDescription(e.target.value)}
                      className="w-full p-2.5 bg-white border border-stone-300 rounded-xl text-xs font-medium focus:border-emerald-700 focus:outline-none"
                      rows={2}
                    />
                  </div>

                  <div className="flex justify-end space-x-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddingItem(false);
                        handleRemoveDishPhoto();
                      }}
                      disabled={isUploadingPhoto}
                      className="px-4 py-2 text-xs font-bold text-stone-600 hover:bg-stone-100 rounded-xl cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isUploadingPhoto}
                      className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-black rounded-xl text-xs shadow-xs transition flex items-center space-x-2 cursor-pointer"
                    >
                      {isUploadingPhoto ? (
                        <>
                          <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Saving Dish & Photo...</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Dish to Menu</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}

              {/* EMPTY STATE FOR SEARCH / FILTERS */}
              {totalVisibleDishes === 0 ? (
                <div className="bg-[#FDFBF7] p-10 sm:p-12 rounded-3xl border border-stone-200 text-center space-y-4 shadow-sm animate-in fade-in">
                  <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto border border-amber-200 shadow-2xs">
                    <UtensilsCrossed className="w-7 h-7" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-base font-black text-stone-900">
                      {totalOriginalDishes === 0
                        ? 'Your Kitchen Menu is Empty'
                        : 'No dishes found. Try another search or filter.'}
                    </h3>
                    <p className="text-xs text-stone-500 font-medium max-w-sm mx-auto">
                      {totalOriginalDishes === 0
                        ? 'Start by creating categories and adding traditional delicacies or fresh dishes to your menu.'
                        : `No dishes match your selected filter (${menuFilter === 'ALL' ? 'All' : menuFilter === 'VEG' ? 'Veg Only' : 'Non-Veg Only'})${menuSearch ? ` and query "${menuSearch}"` : ''}.`}
                    </p>
                  </div>

                  <div className="flex items-center justify-center gap-3 pt-2">
                    {totalOriginalDishes > 0 ? (
                      <button
                        type="button"
                        onClick={() => {
                          setMenuFilter('ALL');
                          setMenuSearch('');
                        }}
                        className="bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs py-2.5 px-5 rounded-2xl shadow-sm transition flex items-center space-x-1.5 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Reset Filters & Search</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setIsAddingItem(true)}
                        className="bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs py-2.5 px-5 rounded-2xl shadow-sm transition flex items-center space-x-1.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Your First Dish</span>
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                /* Categories & Dishes Grid */
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {filteredCategories
                    .filter((cat) => (cat.items?.length || 0) > 0)
                    .map((cat) => (
                      <div key={cat.id} className="bg-[#FDFBF7] rounded-3xl p-5 sm:p-6 border border-stone-200 shadow-sm space-y-4 flex flex-col justify-between">
                        <div className="space-y-3">
                          <div className="flex items-center justify-between border-b border-stone-200/70 pb-3">
                            <div>
                              <h3 className="font-black text-stone-900 text-base">
                                {cat.name} {cat.localName ? `(${cat.localName})` : ''}
                              </h3>
                              <span className="text-xs text-stone-500 font-medium">{cat.items?.length || 0} dishes shown</span>
                            </div>
                          </div>

                          <div className="divide-y divide-stone-200/60">
                            {cat.items?.map((item) => (
                              <div key={item.id} className="py-3.5 flex items-center justify-between text-xs gap-3">
                                <div className="flex items-center space-x-3 min-w-0">
                                  {/* Dish Thumbnail Image / Food Placeholder */}
                                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden bg-stone-100 border border-stone-200 flex-shrink-0 flex items-center justify-center relative shadow-2xs">
                                    {item.imageUrl ? (
                                      <img
                                        src={item.imageUrl}
                                        alt={item.name}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                          (e.target as HTMLImageElement).style.display = 'none';
                                        }}
                                      />
                                    ) : (
                                      <UtensilsCrossed className="w-6 h-6 text-stone-400" />
                                    )}
                                    <span
                                      className={`absolute top-1 left-1 w-2.5 h-2.5 rounded-full border border-white shadow-2xs ${
                                        item.isVeg ? 'bg-emerald-600' : 'bg-red-600'
                                      }`}
                                      title={item.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
                                    />
                                  </div>

                                  <div className="space-y-0.5 min-w-0">
                                    <div className="flex items-center space-x-1.5 truncate">
                                      <span className="font-black text-stone-900 text-sm truncate">{item.name}</span>
                                      {item.localName && (
                                        <span className="text-stone-500 text-xs font-semibold truncate">({item.localName})</span>
                                      )}
                                    </div>
                                    <div className="flex items-center space-x-3 text-xs">
                                      <span className="font-black text-emerald-800">₹{item.price}</span>
                                      {item.prepTimeMinutes && (
                                        <span className="text-stone-500 font-medium text-[11px]">⏱ {item.prepTimeMinutes} mins</span>
                                      )}
                                      <span className={`text-[10px] font-extrabold px-1.5 py-0.2 rounded ${
                                        item.isVeg ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800'
                                      }`}>
                                        {item.isVeg ? 'VEG' : 'NON-VEG'}
                                      </span>
                                    </div>
                                    {item.description && (
                                      <p className="text-stone-500 text-[11px] line-clamp-1">{item.description}</p>
                                    )}
                                  </div>
                                </div>

                                <div className="flex items-center space-x-2 flex-shrink-0">
                                  {/* In-Stock Toggle */}
                                  <button
                                    type="button"
                                    onClick={() => handleToggleItemStock(item.id)}
                                    className={`px-3 py-1.5 rounded-xl font-black text-xs transition cursor-pointer ${
                                      item.isAvailable
                                        ? 'bg-emerald-100 text-emerald-900 hover:bg-emerald-200 border border-emerald-300'
                                        : 'bg-stone-200 text-stone-700 hover:bg-stone-300 border border-stone-300'
                                    }`}
                                  >
                                    {item.isAvailable ? 'In Stock' : 'Out of Stock'}
                                  </button>

                                  {/* Edit Button */}
                                  <button
                                    type="button"
                                    onClick={() => handleOpenEditItem(item)}
                                    className="p-2 text-stone-500 hover:text-emerald-700 rounded-xl hover:bg-emerald-50 transition cursor-pointer border border-stone-200"
                                    title="Edit dish details"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>

                                  {/* Delete Button */}
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteItem(item.id)}
                                    className="p-2 text-stone-400 hover:text-red-600 rounded-xl hover:bg-red-50 transition cursor-pointer border border-stone-200"
                                    title="Delete dish"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          );
        })()}

        {/* ======================================================================= */}
        {/* SECTION E: RESTAURANT PROFILE & DETAILS */}
        {/* ======================================================================= */}
        {activeSection === 'DETAILS' && (
          <div className="space-y-6">
            {/* View Mode */}
            {!isEditingDetails && (
              <div className="bg-[#FDFBF7] p-6 sm:p-7 rounded-3xl border border-stone-200 shadow-sm space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between border-b border-stone-200/70 pb-4 gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <h2 className="text-xl sm:text-2xl font-black text-stone-900">{restaurant?.name}</h2>
                      <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-900 font-extrabold text-[10px] rounded-full">
                        Active
                      </span>
                    </div>
                    <p className="text-xs text-stone-500 font-medium">{restaurant?.description || 'Authentic rural cuisine and village delicacies.'}</p>
                  </div>

                  <div className="flex items-center space-x-3">
                    {user?.role !== 'RESTAURANT_STAFF' && (
                      <button
                        type="button"
                        onClick={handleStartEditDetails}
                        className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black px-4 py-2.5 rounded-xl transition flex items-center space-x-2 shadow-sm cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit Details</span>
                      </button>
                    )}
                    <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-800 flex items-center justify-center font-bold">
                      <Store className="w-6 h-6" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                  <div className="p-4 bg-white rounded-2xl border border-stone-200/80 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-stone-500">Business Type</span>
                    <div className="font-black text-stone-900 text-sm">{restaurant?.businessType?.replace(/_/g, ' ')}</div>
                  </div>

                  <div className="p-4 bg-white rounded-2xl border border-stone-200/80 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-stone-500">Operating Hours</span>
                    <div className="font-black text-stone-900 text-sm">
                      {restaurant?.openingTime || '07:30'} — {restaurant?.closingTime || '21:30'}
                    </div>
                  </div>

                  <div className="p-4 bg-white rounded-2xl border border-stone-200/80 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-stone-500">Food Certification</span>
                    <div className="font-black text-stone-900 text-sm">
                      {restaurant?.pureVeg ? '🌱 100% Pure Veg' : '🍗 Veg & Non-Veg'}
                    </div>
                  </div>

                  <div className="p-4 bg-white rounded-2xl border border-stone-200/80 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-stone-500">Contact Phone</span>
                    <div className="font-black text-stone-900 text-sm flex items-center space-x-1.5">
                      <Phone className="w-3.5 h-3.5 text-emerald-700" />
                      <span>+91 {restaurant?.phone || user?.phoneNumber}</span>
                    </div>
                  </div>

                  <div className="p-4 bg-white rounded-2xl border border-stone-200/80 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-stone-500">Landmark Address</span>
                    <div className="font-bold text-stone-900 text-xs">{restaurant?.landmarkAddress || 'N/A'}</div>
                  </div>

                  <div className="p-4 bg-white rounded-2xl border border-stone-200/80 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-stone-500">Village Hub</span>
                    <div className="font-bold text-stone-900 text-xs">{restaurant?.village?.name} ({restaurant?.village?.taluka})</div>
                  </div>

                  <div className="p-4 bg-white rounded-2xl border border-stone-200/80 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-stone-500">FSSAI Registration</span>
                    <div className="font-bold text-stone-900 text-xs">{restaurant?.fssaiNumber || 'FSSAI Registered / Verified'}</div>
                  </div>

                  <div className="p-4 bg-white rounded-2xl border border-stone-200/80 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-stone-500">Platform Commission</span>
                    <div className="font-black text-emerald-800 text-sm">{restaurant?.commissionPercentage}%</div>
                  </div>
                </div>
              </div>
            )}

            {/* Edit Mode Form */}
            {isEditingDetails && (
              <form onSubmit={handleSaveRestaurantDetails} className="bg-[#FDFBF7] p-6 sm:p-7 rounded-3xl border border-emerald-200 shadow-md space-y-5 animate-in fade-in">
                <div className="flex items-center justify-between border-b border-stone-200/70 pb-4">
                  <div className="space-y-0.5">
                    <h3 className="text-lg font-black text-stone-900 flex items-center space-x-2">
                      <Edit3 className="w-5 h-5 text-emerald-700" />
                      <span>Edit Restaurant Details</span>
                    </h3>
                    <p className="text-xs text-stone-600 font-medium">
                      Update your restaurant profile, operating timings, contact info, and food preferences.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleCancelEditDetails}
                    className="p-2 text-stone-400 hover:text-stone-700 rounded-xl hover:bg-stone-100 transition cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {editError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-800 font-bold flex items-center space-x-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-600" />
                    <span>{editError}</span>
                  </div>
                )}

                {editSuccess && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 font-bold flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 flex-shrink-0 text-emerald-600" />
                    <span>{editSuccess}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">Restaurant Name *</label>
                    <input
                      type="text"
                      value={editForm.name}
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                      className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-bold focus:border-emerald-700 focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">Contact Phone Number *</label>
                    <input
                      type="text"
                      value={editForm.phone}
                      onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                      placeholder="e.g. 9876543210"
                      className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-bold focus:border-emerald-700 focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">Business Type</label>
                    <select
                      value={editForm.businessType}
                      onChange={(e) => setEditForm({ ...editForm, businessType: e.target.value })}
                      className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-bold focus:border-emerald-700 focus:outline-none"
                    >
                      <option value="RESTAURANT">Restaurant</option>
                      <option value="DHABA">Dhaba</option>
                      <option value="MESS_TIFFIN">Mess / Tiffin Center</option>
                      <option value="HOME_KITCHEN">Home Kitchen</option>
                      <option value="SWEET_MART">Sweet Mart</option>
                      <option value="BAKERY">Bakery</option>
                      <option value="CLOUD_KITCHEN">Cloud Kitchen</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">Opening Time</label>
                    <input
                      type="time"
                      value={editForm.openingTime}
                      onChange={(e) => setEditForm({ ...editForm, openingTime: e.target.value })}
                      className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-bold focus:border-emerald-700 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">Closing Time</label>
                    <input
                      type="time"
                      value={editForm.closingTime}
                      onChange={(e) => setEditForm({ ...editForm, closingTime: e.target.value })}
                      className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-bold focus:border-emerald-700 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">Food Preference</label>
                    <div className="flex items-center space-x-4 p-2 bg-white rounded-xl border border-stone-300 font-bold">
                      <label className="flex items-center space-x-1.5 cursor-pointer text-emerald-800">
                        <input
                          type="radio"
                          name="pureVeg"
                          checked={editForm.pureVeg}
                          onChange={() => setEditForm({ ...editForm, pureVeg: true })}
                        />
                        <span>100% Pure Veg</span>
                      </label>
                      <label className="flex items-center space-x-1.5 cursor-pointer text-stone-800">
                        <input
                          type="radio"
                          name="pureVeg"
                          checked={!editForm.pureVeg}
                          onChange={() => setEditForm({ ...editForm, pureVeg: false })}
                        />
                        <span>Veg & Non-Veg</span>
                      </label>
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">Landmark Address</label>
                    <input
                      type="text"
                      value={editForm.landmarkAddress}
                      onChange={(e) => setEditForm({ ...editForm, landmarkAddress: e.target.value })}
                      placeholder="e.g. Near Bus Stand, Main Road"
                      className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-bold focus:border-emerald-700 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">FSSAI License / Registration No.</label>
                    <input
                      type="text"
                      value={editForm.fssaiNumber}
                      onChange={(e) => setEditForm({ ...editForm, fssaiNumber: e.target.value })}
                      placeholder="e.g. 11521000000123"
                      className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-bold focus:border-emerald-700 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-700 mb-1">Restaurant Description</label>
                  <textarea
                    value={editForm.description}
                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                    placeholder="Describe your kitchen's specialities, traditional recipes..."
                    rows={2}
                    className="w-full p-2.5 bg-white border border-stone-300 rounded-xl text-xs font-medium focus:border-emerald-700 focus:outline-none"
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-2">
                  <button
                    type="button"
                    onClick={handleCancelEditDetails}
                    disabled={editLoading}
                    className="px-4 py-2.5 text-xs font-bold text-stone-600 hover:bg-stone-100 rounded-xl border border-stone-200 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={editLoading}
                    className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-black rounded-xl text-xs shadow-xs transition flex items-center space-x-2 cursor-pointer"
                  >
                    {editLoading ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Saving Changes...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Save Changes</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* ======================================================================= */}
        {/* ======================================================================= */}
        {/* SECTION F: SERVICE AREAS & VILLAGE COVERAGE */}
        {/* ======================================================================= */}
        {activeSection === 'SERVICE_AREAS' && (() => {
          // Filter configured service areas by search and status
          const filteredServiceAreas = configuredServiceAreas.filter((item) => {
            // Status filter
            if (serviceAreaStatusFilter === 'ACTIVE' && !item.serviceArea?.isActive) return false;
            if (serviceAreaStatusFilter === 'INACTIVE' && item.serviceArea?.isActive) return false;

            // Search query filter (matches cluster name, village names, taluka)
            if (serviceAreaSearch.trim()) {
              const q = serviceAreaSearch.trim().toLowerCase();
              const matchClusterName = item.serviceArea?.name?.toLowerCase().includes(q);
              const matchClusterDesc = item.serviceArea?.description?.toLowerCase().includes(q);
              const matchVillages = (item.serviceArea?.villages || []).some(
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                (v: any) => v.village?.name?.toLowerCase().includes(q) || v.village?.taluka?.toLowerCase().includes(q)
              );
              if (!matchClusterName && !matchClusterDesc && !matchVillages) return false;
            }

            return true;
          });

          // Metrics calculation
          const totalConfigured = configuredServiceAreas.length;
          const activeAreasCount = configuredServiceAreas.filter((a) => a.serviceArea?.isActive).length;
          const inactiveAreasCount = totalConfigured - activeAreasCount;

          // Unique covered villages set
          const uniqueVillages = new Set<string>();
          configuredServiceAreas.forEach((item) => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            item.serviceArea?.villages?.forEach((v: any) => {
              if (v.village?.id) uniqueVillages.add(v.village.id);
            });
          });

          // Delivery fee calculation
          const defaultDeliveryFee = restaurant?.deliveryFee || 25;
          const avgDeliveryFee = totalConfigured > 0
            ? Math.round(
                configuredServiceAreas.reduce(
                  (sum, a) => sum + (a.deliveryFeeOverride !== null && a.deliveryFeeOverride !== undefined ? Number(a.deliveryFeeOverride) : defaultDeliveryFee),
                  0
                ) / totalConfigured
              )
            : defaultDeliveryFee;

          // Estimated delivery time
          const defaultEstTime = restaurant?.estimatedDeliveryMinutes || 35;
          const avgEstTime = totalConfigured > 0
            ? Math.round(
                configuredServiceAreas.reduce(
                  (sum, a) => sum + (a.estimatedDeliveryMinutes || defaultEstTime),
                  0
                ) / totalConfigured
              )
            : defaultEstTime;

          // Available clusters that are not yet added
          const unconfiguredAreas = availablePlatformAreas.filter(
            (pArea) => !configuredServiceAreas.some((cArea) => cArea.serviceAreaId === pArea.id)
          );

          return (
            <div className="space-y-6">
              {/* Header Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FDFBF7] p-5 rounded-3xl border border-stone-200 shadow-2xs">
                <div>
                  <div className="flex items-center space-x-2">
                    <h2 className="text-base font-black text-stone-900">Rural Service Areas & Coverage</h2>
                    <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-800 text-[11px] font-black rounded-full border border-emerald-200">
                      {totalConfigured} Clusters Configured
                    </span>
                  </div>
                  <p className="text-xs text-stone-500 font-medium mt-0.5">
                    Manage rural delivery clusters, set village delivery fees, minimum orders, and dispatch timings.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsAddingServiceArea(true);
                    setAddAreaError(null);
                    setSelectedAreaIdToAdd(unconfiguredAreas[0]?.id || '');
                  }}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black px-4 py-2.5 rounded-xl transition flex items-center space-x-1.5 shadow-sm cursor-pointer whitespace-nowrap self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Service Area</span>
                </button>
              </div>

              {/* REAL METRICS OVERVIEW CARDS */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className="p-4 sm:p-5 bg-[#FDFBF7] rounded-3xl border border-stone-200 shadow-2xs space-y-1">
                  <div className="flex items-center justify-between text-stone-400">
                    <span className="text-[10px] uppercase font-extrabold text-stone-500 tracking-wider">Clusters</span>
                    <Layers className="w-4 h-4 text-emerald-700" />
                  </div>
                  <div className="text-2xl font-black text-stone-900">{totalConfigured}</div>
                  <div className="text-[11px] text-stone-500 font-medium">
                    <strong className="text-emerald-700">{activeAreasCount} Active</strong> • {inactiveAreasCount} Inactive
                  </div>
                </div>

                <div className="p-4 sm:p-5 bg-[#FDFBF7] rounded-3xl border border-stone-200 shadow-2xs space-y-1">
                  <div className="flex items-center justify-between text-stone-400">
                    <span className="text-[10px] uppercase font-extrabold text-stone-500 tracking-wider">Covered Villages</span>
                    <MapPinned className="w-4 h-4 text-emerald-700" />
                  </div>
                  <div className="text-2xl font-black text-stone-900">{uniqueVillages.size}</div>
                  <div className="text-[11px] text-stone-500 font-medium">
                    Rural households served
                  </div>
                </div>

                <div className="p-4 sm:p-5 bg-[#FDFBF7] rounded-3xl border border-stone-200 shadow-2xs space-y-1">
                  <div className="flex items-center justify-between text-stone-400">
                    <span className="text-[10px] uppercase font-extrabold text-stone-500 tracking-wider">Avg Delivery Fee</span>
                    <IndianRupee className="w-4 h-4 text-emerald-700" />
                  </div>
                  <div className="text-2xl font-black text-emerald-800">₹{avgDeliveryFee}</div>
                  <div className="text-[11px] text-stone-500 font-medium">
                    Per customer order
                  </div>
                </div>

                <div className="p-4 sm:p-5 bg-[#FDFBF7] rounded-3xl border border-stone-200 shadow-2xs space-y-1">
                  <div className="flex items-center justify-between text-stone-400">
                    <span className="text-[10px] uppercase font-extrabold text-stone-500 tracking-wider">Avg Delivery Time</span>
                    <Clock className="w-4 h-4 text-emerald-700" />
                  </div>
                  <div className="text-2xl font-black text-stone-900">{avgEstTime} <span className="text-sm font-bold text-stone-500">mins</span></div>
                  <div className="text-[11px] text-stone-500 font-medium">
                    Kitchen to doorstep
                  </div>
                </div>
              </div>

              {/* SEARCH & STATUS FILTER BAR */}
              <div className="bg-[#FDFBF7] p-4 sm:p-5 rounded-3xl border border-stone-200 shadow-2xs space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  {/* Status Pills */}
                  <div className="flex items-center space-x-2 overflow-x-auto pb-1 sm:pb-0">
                    <button
                      type="button"
                      onClick={() => setServiceAreaStatusFilter('ALL')}
                      className={`px-4 py-2 rounded-2xl text-xs font-black transition cursor-pointer flex items-center space-x-1.5 whitespace-nowrap ${
                        serviceAreaStatusFilter === 'ALL'
                          ? 'bg-emerald-800 text-white shadow-xs ring-2 ring-emerald-700/20'
                          : 'bg-white text-stone-700 border border-stone-200 hover:bg-stone-100'
                      }`}
                    >
                      <span>All Areas</span>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                        serviceAreaStatusFilter === 'ALL' ? 'bg-white/20 text-white' : 'bg-stone-100 text-stone-600'
                      }`}>
                        {totalConfigured}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setServiceAreaStatusFilter('ACTIVE')}
                      className={`px-4 py-2 rounded-2xl text-xs font-black transition cursor-pointer flex items-center space-x-1.5 whitespace-nowrap ${
                        serviceAreaStatusFilter === 'ACTIVE'
                          ? 'bg-emerald-700 text-white shadow-xs ring-2 ring-emerald-600/30'
                          : 'bg-white text-stone-700 border border-stone-200 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-200'
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border border-white inline-block"></span>
                      <span>Active</span>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                        serviceAreaStatusFilter === 'ACTIVE' ? 'bg-white/20 text-white' : 'bg-emerald-50 text-emerald-800'
                      }`}>
                        {activeAreasCount}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setServiceAreaStatusFilter('INACTIVE')}
                      className={`px-4 py-2 rounded-2xl text-xs font-black transition cursor-pointer flex items-center space-x-1.5 whitespace-nowrap ${
                        serviceAreaStatusFilter === 'INACTIVE'
                          ? 'bg-stone-800 text-white shadow-xs ring-2 ring-stone-700/30'
                          : 'bg-white text-stone-700 border border-stone-200 hover:bg-stone-100'
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-stone-400 border border-white inline-block"></span>
                      <span>Inactive</span>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                        serviceAreaStatusFilter === 'INACTIVE' ? 'bg-white/20 text-white' : 'bg-stone-100 text-stone-700'
                      }`}>
                        {inactiveAreasCount}
                      </span>
                    </button>
                  </div>

                  {/* Search bar */}
                  <div className="relative flex-1 md:max-w-md">
                    <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      placeholder="Search cluster name, village, or taluka..."
                      value={serviceAreaSearch}
                      onChange={(e) => setServiceAreaSearch(e.target.value)}
                      className="w-full pl-10 pr-8 py-2 bg-white border border-stone-300 rounded-2xl text-xs font-bold text-stone-900 placeholder:text-stone-400 placeholder:font-medium focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700 focus:outline-none transition shadow-2xs"
                    />
                    {serviceAreaSearch && (
                      <button
                        type="button"
                        onClick={() => setServiceAreaSearch('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-700 rounded-full hover:bg-stone-100 transition cursor-pointer"
                        title="Clear search"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Reset Filter Action */}
                {(serviceAreaStatusFilter !== 'ALL' || serviceAreaSearch.trim()) && (
                  <div className="flex items-center justify-between pt-2 border-t border-stone-200/70 text-xs">
                    <div className="text-stone-600 font-medium">
                      Showing <strong className="text-stone-900 font-black">{filteredServiceAreas.length}</strong> of {totalConfigured} clusters
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setServiceAreaStatusFilter('ALL');
                        setServiceAreaSearch('');
                      }}
                      className="text-emerald-700 hover:text-emerald-800 font-black text-xs hover:underline cursor-pointer flex items-center space-x-1"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Reset Filters</span>
                    </button>
                  </div>
                )}
              </div>

              {/* LIST OF CONFIGURED SERVICE AREAS */}
              {loadingServiceAreas ? (
                <div className="py-16 text-center space-y-3 bg-[#FDFBF7] rounded-3xl border border-stone-200">
                  <div className="w-8 h-8 border-3 border-emerald-700 border-t-transparent rounded-full animate-spin mx-auto"></div>
                  <p className="text-xs font-bold text-stone-600">Loading configured service clusters...</p>
                </div>
              ) : filteredServiceAreas.length === 0 ? (
                <div className="bg-[#FDFBF7] p-10 sm:p-12 rounded-3xl border border-stone-200 text-center space-y-4 shadow-sm animate-in fade-in">
                  <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto border border-amber-200 shadow-2xs">
                    <MapPin className="w-7 h-7" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-base font-black text-stone-900">
                      {totalConfigured === 0 ? 'No Service Areas Configured' : 'No matching service areas found'}
                    </h3>
                    <p className="text-xs text-stone-500 font-medium max-w-sm mx-auto">
                      {totalConfigured === 0
                        ? 'Add rural clusters to start accepting orders from nearby villages and manage custom delivery fees.'
                        : `No service areas match your current filter and search query "${serviceAreaSearch}".`}
                    </p>
                  </div>

                  <div className="flex items-center justify-center gap-3 pt-2">
                    {totalConfigured > 0 ? (
                      <button
                        type="button"
                        onClick={() => {
                          setServiceAreaStatusFilter('ALL');
                          setServiceAreaSearch('');
                        }}
                        className="bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs py-2.5 px-5 rounded-2xl shadow-sm transition flex items-center space-x-1.5 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Reset Filters</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingServiceArea(true);
                          setSelectedAreaIdToAdd(unconfiguredAreas[0]?.id || '');
                        }}
                        className="bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs py-2.5 px-5 rounded-2xl shadow-sm transition flex items-center space-x-1.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Configure Your First Area</span>
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {filteredServiceAreas.map((item) => {
                    const cluster = item.serviceArea;
                    const villages = cluster?.villages || [];
                    const feeToDisplay = item.deliveryFeeOverride !== null && item.deliveryFeeOverride !== undefined
                      ? item.deliveryFeeOverride
                      : defaultDeliveryFee;
                    const isCustomFee = item.deliveryFeeOverride !== null && item.deliveryFeeOverride !== undefined;
                    const estTime = item.estimatedDeliveryMinutes || defaultEstTime;

                    return (
                      <div
                        key={item.id}
                        className="bg-[#FDFBF7] rounded-3xl p-5 sm:p-6 border border-stone-200 shadow-sm space-y-4 flex flex-col justify-between hover:border-emerald-300 transition"
                      >
                        <div className="space-y-3">
                          {/* Top Row: Cluster Title & Status */}
                          <div className="flex items-start justify-between border-b border-stone-200/70 pb-3 gap-2">
                            <div>
                              <div className="flex items-center space-x-2">
                                <h3 className="font-black text-stone-900 text-base">
                                  {cluster?.name}
                                </h3>
                                <span
                                  className={`text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                                    cluster?.isActive
                                      ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                                      : 'bg-stone-200 text-stone-700 border border-stone-300'
                                  }`}
                                >
                                  {cluster?.isActive ? 'Active' : 'Inactive'}
                                </span>
                              </div>
                              {cluster?.description && (
                                <p className="text-xs text-stone-500 font-medium mt-0.5">
                                  {cluster.description}
                                </p>
                              )}
                            </div>

                            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center font-bold flex-shrink-0">
                              <MapPin className="w-5 h-5" />
                            </div>
                          </div>

                          {/* Covered Villages Pills */}
                          <div className="space-y-1.5">
                            <div className="text-[11px] font-bold text-stone-500 flex items-center justify-between">
                              <span>Covered Villages ({villages.length})</span>
                              {villages[0]?.village?.taluka && (
                                <span className="text-stone-400 font-medium">Taluka: {villages[0].village.taluka}</span>
                              )}
                            </div>

                            <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pr-1">
                              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                              {villages.map((vObj: any) => (
                                <span
                                  key={vObj.id || vObj.village?.id}
                                  className="inline-flex items-center space-x-1 px-2.5 py-1 bg-white rounded-xl border border-stone-200/90 text-stone-800 text-[11px] font-bold shadow-2xs"
                                >
                                  <span className="text-emerald-700">📍</span>
                                  <span>{vObj.village?.name}</span>
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Configuration Details Grid */}
                          <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
                            <div className="p-2.5 bg-white rounded-2xl border border-stone-200/80 space-y-0.5">
                              <span className="text-[10px] font-bold text-stone-500 block">Delivery Fee</span>
                              <div className="font-black text-emerald-800 text-sm">₹{feeToDisplay}</div>
                              <span className="text-[9px] font-semibold text-stone-400 block">
                                {isCustomFee ? 'Custom Rate' : 'Default Rate'}
                              </span>
                            </div>

                            <div className="p-2.5 bg-white rounded-2xl border border-stone-200/80 space-y-0.5">
                              <span className="text-[10px] font-bold text-stone-500 block">Min Order</span>
                              <div className="font-black text-stone-900 text-sm">
                                {item.minOrderAmount ? `₹${item.minOrderAmount}` : 'No Min'}
                              </div>
                              <span className="text-[9px] font-semibold text-stone-400 block">
                                {item.minOrderAmount ? 'Enforced' : 'Any Amount'}
                              </span>
                            </div>

                            <div className="p-2.5 bg-white rounded-2xl border border-stone-200/80 space-y-0.5">
                              <span className="text-[10px] font-bold text-stone-500 block">Est. Time</span>
                              <div className="font-black text-stone-900 text-sm">{estTime} m</div>
                              <span className="text-[9px] font-semibold text-stone-400 block">Doorstep Time</span>
                            </div>
                          </div>
                        </div>

                        {/* Footer Action Buttons */}
                        <div className="pt-3 border-t border-stone-200/70 flex items-center justify-end space-x-2">
                          <button
                            type="button"
                            onClick={() => handleOpenEditServiceArea(item)}
                            className="px-3.5 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold rounded-xl transition flex items-center space-x-1.5 cursor-pointer border border-stone-200"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit Settings</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenRemoveServiceArea(item)}
                            className="px-3 py-2 text-stone-400 hover:text-red-700 rounded-xl hover:bg-red-50 text-xs font-bold transition flex items-center space-x-1 cursor-pointer"
                            title="Remove service area"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })()}

        {/* ======================================================================= */}
        {/* SECTION G: EARNINGS & FINANCES */}
        {/* ======================================================================= */}
        {activeSection === 'EARNINGS' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-[#FDFBF7] p-6 rounded-3xl border border-stone-200 shadow-sm space-y-2">
                <span className="text-xs text-stone-500 font-bold uppercase tracking-wider block">Total Gross Sales</span>
                <span className="text-3xl font-black text-stone-900 block">₹{metrics?.totalGrossSales || 0}</span>
                <p className="text-[11px] text-stone-500">Total customer food order value</p>
              </div>

              <div className="bg-[#FDFBF7] p-6 rounded-3xl border border-stone-200 shadow-sm space-y-2">
                <span className="text-xs text-stone-500 font-bold uppercase tracking-wider block">
                  Platform Commission ({restaurant?.commissionPercentage}%)
                </span>
                <span className="text-3xl font-black text-amber-700 block">₹{metrics?.totalCommissionPaid || 0}</span>
                <p className="text-[11px] text-stone-500">GramSetu delivery & tech platform share</p>
              </div>

              <div className="bg-[#FDFBF7] p-6 rounded-3xl border border-stone-200 shadow-sm space-y-2">
                <span className="text-xs text-stone-500 font-bold uppercase tracking-wider block">Net Kitchen Payout</span>
                <span className="text-3xl font-black text-emerald-800 block">₹{metrics?.todayRevenue || 0}</span>
                <p className="text-[11px] text-emerald-700 font-bold">✓ Settled to your registered bank account</p>
              </div>
            </div>

            <div className="bg-[#FDFBF7] p-6 rounded-3xl border border-stone-200 shadow-sm space-y-3 text-xs">
              <h4 className="font-black text-stone-900 text-sm">Settlement Information</h4>
              <p className="text-stone-600 leading-relaxed">
                GramSetu settles kitchen payouts on a standard cycle. Cash-on-delivery payments collected by delivery partners are automatically balanced with your digital earnings.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* 1. EDIT DISH ITEM MODAL */}
      {/* ========================================================================= */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in overflow-y-auto">
          <div className="bg-[#FDFBF7] rounded-3xl max-w-lg w-full p-6 sm:p-7 space-y-4 shadow-2xl border border-stone-200 my-8">
            <div className="flex items-center justify-between border-b border-stone-200/70 pb-3">
              <div className="space-y-0.5">
                <h3 className="text-base font-black text-stone-900 flex items-center space-x-2">
                  <Edit3 className="w-4 h-4 text-emerald-700" />
                  <span>Edit Dish Details</span>
                </h3>
                <p className="text-xs text-stone-500 font-medium">
                  Update name, recipe description, price, food type, or change dish photo.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCancelEditItem}
                className="p-1 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-100 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {editItemError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-800 font-bold flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-600" />
                <span>{editItemError}</span>
              </div>
            )}

            <form onSubmit={handleSaveEditItem} className="space-y-4 text-xs">
              {/* Photo Upload & Preview Zone */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-stone-700">Dish Photo</label>

                {editItemImagePreview ? (
                  <div className="p-3 bg-white rounded-2xl border border-stone-300 flex items-center justify-between gap-4">
                    <div className="flex items-center space-x-3 min-w-0">
                      <img
                        src={editItemImagePreview}
                        alt="Dish preview"
                        className="w-14 h-14 rounded-xl object-cover border border-stone-200 shadow-2xs flex-shrink-0"
                      />
                      <div className="space-y-0.5 min-w-0">
                        <p className="text-xs font-bold text-stone-900 truncate">Photo selected</p>
                        <p className="text-[10px] text-emerald-700 font-semibold">✓ Ready to update</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 flex-shrink-0">
                      <label className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-bold transition cursor-pointer border border-stone-300">
                        Change Photo
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleEditPhotoSelect}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={handleRemoveEditDishPhoto}
                        className="p-1.5 text-stone-400 hover:text-red-600 rounded-xl hover:bg-red-50 transition cursor-pointer"
                        title="Remove Photo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="border-2 border-dashed rounded-2xl p-4 text-center transition cursor-pointer bg-white border-stone-300 hover:border-emerald-600 hover:bg-emerald-50/30">
                    <label className="cursor-pointer block space-y-1.5">
                      <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto border border-emerald-100">
                        <UploadCloud className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-stone-900">
                          <span className="text-emerald-700 underline underline-offset-2">Upload new dish photo</span>
                        </p>
                        <p className="text-[10px] text-stone-500 font-medium">JPEG, PNG, or WebP (Max 5 MB)</p>
                      </div>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleEditPhotoSelect}
                        className="hidden"
                      />
                    </label>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-stone-700 mb-1">Dish Name *</label>
                  <input
                    type="text"
                    value={editItemName}
                    onChange={(e) => setEditItemName(e.target.value)}
                    className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-bold focus:border-emerald-700 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-700 mb-1">Local Name (मराठी / हिन्दी)</label>
                  <input
                    type="text"
                    value={editItemLocalName}
                    onChange={(e) => setEditItemLocalName(e.target.value)}
                    className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-bold focus:border-emerald-700 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-stone-700 mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    value={editItemPrice}
                    onChange={(e) => setEditItemPrice(Number(e.target.value))}
                    className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-bold focus:border-emerald-700 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-700 mb-1">Prep Time (Mins)</label>
                  <input
                    type="number"
                    value={editItemPrepTime}
                    onChange={(e) => setEditItemPrepTime(Number(e.target.value))}
                    className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-bold focus:border-emerald-700 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-700 mb-1">Food Preference</label>
                  <div className="flex items-center space-x-3 p-2 bg-white rounded-xl border border-stone-300 font-bold">
                    <label className="flex items-center space-x-1 cursor-pointer text-emerald-800">
                      <input
                        type="radio"
                        name="editIsVeg"
                        checked={editItemIsVeg}
                        onChange={() => setEditItemIsVeg(true)}
                      />
                      <span>Veg</span>
                    </label>
                    <label className="flex items-center space-x-1 cursor-pointer text-red-800">
                      <input
                        type="radio"
                        name="editIsVeg"
                        checked={!editItemIsVeg}
                        onChange={() => setEditItemIsVeg(false)}
                      />
                      <span>Non-Veg</span>
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-700 mb-1">Dish Description</label>
                <textarea
                  value={editItemDescription}
                  onChange={(e) => setEditItemDescription(e.target.value)}
                  rows={2}
                  className="w-full p-2.5 bg-white border border-stone-300 rounded-xl text-xs font-medium focus:border-emerald-700 focus:outline-none"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={handleCancelEditItem}
                  disabled={isSavingEditItem}
                  className="px-4 py-2.5 text-xs font-bold text-stone-600 hover:bg-stone-100 rounded-xl border border-stone-200 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingEditItem}
                  className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-black rounded-xl text-xs shadow-xs transition flex items-center space-x-2 cursor-pointer"
                >
                  {isSavingEditItem ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Updating Dish...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. ADD SERVICE AREA MODAL */}
      {/* ========================================================================= */}
      {isAddingServiceArea && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in overflow-y-auto">
          <div className="bg-[#FDFBF7] rounded-3xl max-w-lg w-full p-6 sm:p-7 space-y-4 shadow-2xl border border-stone-200 my-8">
            <div className="flex items-center justify-between border-b border-stone-200/70 pb-3">
              <div className="space-y-0.5">
                <h3 className="text-base font-black text-stone-900 flex items-center space-x-2">
                  <Plus className="w-4 h-4 text-emerald-700" />
                  <span>Add Rural Service Area</span>
                </h3>
                <p className="text-xs text-stone-500 font-medium">
                  Connect your kitchen to a rural village cluster to start receiving customer orders.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsAddingServiceArea(false)}
                className="p-1 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-100 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {addAreaError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-800 font-bold flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-600" />
                <span>{addAreaError}</span>
              </div>
            )}

            <form onSubmit={handleAddServiceArea} className="space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-stone-700 mb-1">Select Service Area Cluster *</label>
                <select
                  value={selectedAreaIdToAdd}
                  onChange={(e) => setSelectedAreaIdToAdd(e.target.value)}
                  className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-bold focus:border-emerald-700 focus:outline-none"
                  required
                >
                  <option value="">-- Choose Platform Cluster --</option>
                  {availablePlatformAreas.map((area) => {
                    const isAlreadyConfigured = configuredServiceAreas.some((c) => c.serviceAreaId === area.id);
                    return (
                      <option key={area.id} value={area.id} disabled={isAlreadyConfigured}>
                        {area.name} ({area.villages?.length || 0} villages) {isAlreadyConfigured ? '— Already Added' : ''}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-stone-700 mb-1">
                    Delivery Fee Override (₹)
                  </label>
                  <input
                    type="number"
                    placeholder={`Default: ₹${restaurant?.deliveryFee || 25}`}
                    value={addAreaFeeOverride}
                    onChange={(e) => setAddAreaFeeOverride(e.target.value)}
                    className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-bold focus:border-emerald-700 focus:outline-none"
                  />
                  <span className="text-[10px] text-stone-400 mt-0.5 block">Leave blank for default</span>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-700 mb-1">
                    Min Order Value (₹)
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 150 (Optional)"
                    value={addAreaMinOrder}
                    onChange={(e) => setAddAreaMinOrder(e.target.value)}
                    className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-bold focus:border-emerald-700 focus:outline-none"
                  />
                  <span className="text-[10px] text-stone-400 mt-0.5 block">Optional minimum</span>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-700 mb-1">
                    Est. Delivery Time (Mins)
                  </label>
                  <input
                    type="number"
                    value={addAreaEstMinutes}
                    onChange={(e) => setAddAreaEstMinutes(Number(e.target.value))}
                    className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-bold focus:border-emerald-700 focus:outline-none"
                    required
                  />
                  <span className="text-[10px] text-stone-400 mt-0.5 block">10 to 180 minutes</span>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingServiceArea(false)}
                  disabled={addAreaLoading}
                  className="px-4 py-2.5 text-xs font-bold text-stone-600 hover:bg-stone-100 rounded-xl border border-stone-200 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addAreaLoading}
                  className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-black rounded-xl text-xs shadow-xs transition flex items-center space-x-2 cursor-pointer"
                >
                  {addAreaLoading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Adding Cluster...</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      <span>Add to Kitchen Coverage</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. EDIT SERVICE AREA SETTINGS MODAL */}
      {/* ========================================================================= */}
      {editingServiceArea && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in overflow-y-auto">
          <div className="bg-[#FDFBF7] rounded-3xl max-w-lg w-full p-6 sm:p-7 space-y-4 shadow-2xl border border-stone-200 my-8">
            <div className="flex items-center justify-between border-b border-stone-200/70 pb-3">
              <div className="space-y-0.5">
                <h3 className="text-base font-black text-stone-900 flex items-center space-x-2">
                  <Edit3 className="w-4 h-4 text-emerald-700" />
                  <span>Edit Cluster Settings: {editingServiceArea.serviceArea?.name}</span>
                </h3>
                <p className="text-xs text-stone-500 font-medium">
                  Update custom delivery fee override, minimum order value, or delivery time for this cluster.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setEditingServiceArea(null)}
                className="p-1 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-100 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {editAreaError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-800 font-bold flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-600" />
                <span>{editAreaError}</span>
              </div>
            )}

            <form onSubmit={handleUpdateServiceArea} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-stone-700 mb-1">
                    Delivery Fee Override (₹)
                  </label>
                  <input
                    type="number"
                    placeholder={`Default: ₹${restaurant?.deliveryFee || 25}`}
                    value={editAreaFeeOverride}
                    onChange={(e) => setEditAreaFeeOverride(e.target.value)}
                    className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-bold focus:border-emerald-700 focus:outline-none"
                  />
                  <span className="text-[10px] text-stone-400 mt-0.5 block">Leave blank for default</span>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-700 mb-1">
                    Min Order Value (₹)
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 150 (Optional)"
                    value={editAreaMinOrder}
                    onChange={(e) => setEditAreaMinOrder(e.target.value)}
                    className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-bold focus:border-emerald-700 focus:outline-none"
                  />
                  <span className="text-[10px] text-stone-400 mt-0.5 block">Leave blank for none</span>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-700 mb-1">
                    Est. Delivery Time (Mins)
                  </label>
                  <input
                    type="number"
                    value={editAreaEstMinutes}
                    onChange={(e) => setEditAreaEstMinutes(Number(e.target.value))}
                    className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-bold focus:border-emerald-700 focus:outline-none"
                    required
                  />
                  <span className="text-[10px] text-stone-400 mt-0.5 block">10 to 180 minutes</span>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingServiceArea(null)}
                  disabled={editAreaLoading}
                  className="px-4 py-2.5 text-xs font-bold text-stone-600 hover:bg-stone-100 rounded-xl border border-stone-200 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editAreaLoading}
                  className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-black rounded-xl text-xs shadow-xs transition flex items-center space-x-2 cursor-pointer"
                >
                  {editAreaLoading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Saving Changes...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Save Cluster Settings</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. REMOVE SERVICE AREA CONFIRMATION MODAL */}
      {/* ========================================================================= */}
      {removingServiceArea && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-[#FDFBF7] rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl border border-stone-200">
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-700 flex items-center justify-center mx-auto border border-red-200">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h4 className="font-black text-stone-900 text-base">
                Remove {removingServiceArea.serviceArea?.name}?
              </h4>
              <p className="text-xs text-stone-600 font-medium">
                Customers in the covered villages will no longer be able to discover or order from your kitchen.
              </p>
            </div>

            {removeAreaError && (
              <div className="p-2.5 bg-red-50 border border-red-200 rounded-xl text-[11px] text-red-800 font-bold">
                {removeAreaError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 pt-2 text-xs font-black">
              <button
                type="button"
                onClick={() => setRemovingServiceArea(null)}
                disabled={removeAreaLoading}
                className="py-2.5 border border-stone-300 text-stone-700 rounded-xl hover:bg-stone-100 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRemoveServiceArea}
                disabled={removeAreaLoading}
                className="py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded-xl shadow-xs transition flex items-center justify-center space-x-1 cursor-pointer"
              >
                {removeAreaLoading ? (
                  <span>Removing...</span>
                ) : (
                  <span>Remove Area</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. PREPARATION TIME ESTIMATE MODAL */}
      {/* ========================================================================= */}
      {prepTimeModalOrderId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-[#FDFBF7] rounded-3xl max-w-sm w-full p-6 space-y-5 shadow-2xl border border-stone-200">
            <div className="space-y-1">
              <h4 className="font-black text-stone-900 text-lg">Estimated Preparation Time</h4>
              <p className="text-xs text-stone-500 font-medium">
                How many minutes will this fresh order take to cook and pack?
              </p>
            </div>

            <div className="grid grid-cols-4 gap-2 text-xs font-black">
              {[15, 20, 30, 45].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSelectedPrepMinutes(m)}
                  className={`py-3 rounded-2xl border transition cursor-pointer ${
                    selectedPrepMinutes === m
                      ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                      : 'bg-white text-stone-800 border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setPrepTimeModalOrderId(null)}
                className="py-3 border border-stone-300 text-stone-700 rounded-2xl text-xs font-black hover:bg-stone-100 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleStartPreparing(prepTimeModalOrderId, selectedPrepMinutes)}
                className="py-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-2xl text-xs font-black shadow-sm transition cursor-pointer"
              >
                Start Cooking
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

