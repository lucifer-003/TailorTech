const { createClient } = require('@supabase/supabase-js');

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

const getPublicUrl = (bucket, path) => {
  const { data } = supabaseAdmin.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
};

const decodeDataUrl = (dataUrl) => {
  const match = /^data:(.+);base64,(.+)$/.exec(dataUrl || '');
  if (!match) {
    throw new Error('Invalid image upload format');
  }

  return {
    mimeType: match[1],
    buffer: Buffer.from(match[2], 'base64'),
  };
};

const uploadDataUrl = async (bucket, userId, dataUrl, prefix) => {
  const { mimeType, buffer } = decodeDataUrl(dataUrl);
  const extension = mimeType.split('/')[1] || 'png';
  const path = `${userId}/${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}.${extension}`;

  const { error } = await supabaseAdmin.storage
    .from(bucket)
    .upload(path, buffer, {
      contentType: mimeType,
      upsert: true,
    });

  if (error) {
    throw new Error(error.message);
  }

  return {
    path,
    url: getPublicUrl(bucket, path),
  };
};

const customerService = {
  async getDashboard(userId) {
    const [{ data: orders }, { data: measurements }, { data: addresses }] = await Promise.all([
      supabaseAdmin
        .from('orders')
        .select('id,title,status,payment_status,final_price,order_date,created_at,estimated_delivery_date')
        .eq('customer_id', userId)
        .order('created_at', { ascending: false })
        .limit(5),
      supabaseAdmin.from('measurements').select('id').eq('customer_id', userId),
      supabaseAdmin.from('customer_addresses').select('id').eq('customer_id', userId),
    ]);

    const orderList = orders || [];
    const activeOrders = orderList.filter((order) => !['completed', 'cancelled'].includes(order.status)).length;

    return {
      stats: {
        totalOrders: orderList.length,
        activeOrders,
        savedMeasurements: measurements?.length || 0,
        savedAddresses: addresses?.length || 0,
      },
      recentOrders: orderList,
    };
  },

  async getProfile(userId) {
    const { data, error } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) throw new Error(error.message);
    return data;
  },

  async updateProfile(userId, payload) {
    const allowed = ['name', 'phone', 'bio', 'address', 'city', 'state', 'postal_code', 'country'];
    const updates = Object.fromEntries(
      Object.entries(payload).filter(([key, value]) => allowed.includes(key) && value !== undefined)
    );

    const { data, error } = await supabaseAdmin
      .from('profiles')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  },

  async uploadAvatar(userId, image) {
    const uploaded = await uploadDataUrl('avatars', userId, image, 'avatar');
    const { data, error } = await supabaseAdmin
      .from('profiles')
      .update({ avatar_url: uploaded.url })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  },

  async listAddresses(userId) {
    const { data, error } = await supabaseAdmin
      .from('customer_addresses')
      .select('*')
      .eq('customer_id', userId)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return data;
  },

  async createAddress(userId, payload) {
    if (payload.is_default) {
      await this.clearDefaultAddress(userId);
    }

    const { data, error } = await supabaseAdmin
      .from('customer_addresses')
      .insert([{ ...payload, customer_id: userId }])
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  },

  async updateAddress(userId, addressId, payload) {
    if (payload.is_default) {
      await this.clearDefaultAddress(userId);
    }

    const { data, error } = await supabaseAdmin
      .from('customer_addresses')
      .update(payload)
      .eq('id', addressId)
      .eq('customer_id', userId)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  },

  async clearDefaultAddress(userId) {
    await supabaseAdmin
      .from('customer_addresses')
      .update({ is_default: false })
      .eq('customer_id', userId);
  },

  async setDefaultAddress(userId, addressId) {
    await this.clearDefaultAddress(userId);
    return this.updateAddress(userId, addressId, { is_default: true });
  },

  async deleteAddress(userId, addressId) {
    const { error } = await supabaseAdmin
      .from('customer_addresses')
      .delete()
      .eq('id', addressId)
      .eq('customer_id', userId);

    if (error) throw new Error(error.message);
    return { id: addressId };
  },

  async listMeasurements(userId) {
    const { data, error } = await supabaseAdmin
      .from('measurements')
      .select('*')
      .eq('customer_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return data;
  },

  async createMeasurement(userId, payload) {
    const { data, error } = await supabaseAdmin
      .from('measurements')
      .insert([{ ...payload, customer_id: userId }])
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  },

  async updateMeasurement(userId, measurementId, payload) {
    const { data, error } = await supabaseAdmin
      .from('measurements')
      .update(payload)
      .eq('id', measurementId)
      .eq('customer_id', userId)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  },

  async deleteMeasurement(userId, measurementId) {
    const { error } = await supabaseAdmin
      .from('measurements')
      .delete()
      .eq('id', measurementId)
      .eq('customer_id', userId);

    if (error) throw new Error(error.message);
    return { id: measurementId };
  },

  async listTailors() {
    const { data, error } = await supabaseAdmin
      .from('profiles')
      .select('id,name,avatar_url,tailor_bio,tailor_years_experience,tailor_specialties,tailor_rating,tailor_total_reviews')
      .eq('is_tailor', true)
      .eq('is_active', true)
      .order('tailor_rating', { ascending: false })
      .limit(12);

    if (error) throw new Error(error.message);
    return data;
  },

  async listOrders(userId, filters = {}) {
    let query = supabaseAdmin
      .from('orders')
      .select('*, order_items(*), order_reference_images(*)')
      .eq('customer_id', userId)
      .order('created_at', { ascending: false });

    if (filters.status) query = query.eq('status', filters.status);
    if (filters.search) query = query.ilike('title', `%${filters.search}%`);

    const { data, error } = await query;

    if (error) throw new Error(error.message);
    return data;
  },

  async getOrder(userId, orderId) {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('*, order_items(*), order_reference_images(*), appointments(*)')
      .eq('id', orderId)
      .eq('customer_id', userId)
      .single();

    if (error) throw new Error(error.message);
    return data;
  },

  async createOrder(userId, payload) {
    const { items = [], referenceImages = [], appointment, ...orderInput } = payload;
    const tailorId = orderInput.tailor_id || await this.getDefaultTailorId();

    if (!tailorId) {
      throw new Error('No available tailor found. Add an active tailor profile before booking.');
    }

    let appointmentId = null;
    if (appointment?.appointment_date && appointment?.appointment_time) {
      const { data: appointmentData, error: appointmentError } = await supabaseAdmin
        .from('appointments')
        .insert([{
          customer_id: userId,
          tailor_id: tailorId,
          title: `Pickup for ${orderInput.title}`,
          description: appointment.description || 'Customer pickup appointment',
          appointment_date: appointment.appointment_date,
          appointment_time: appointment.appointment_time,
          location_type: 'home',
          location_address: appointment.location_address,
          notes: appointment.notes,
        }])
        .select()
        .single();

      if (appointmentError) throw new Error(appointmentError.message);
      appointmentId = appointmentData.id;
    }

    const orderNumber = `TT-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const orderPayload = {
      ...orderInput,
      order_number: orderNumber,
      customer_id: userId,
      tailor_id: tailorId,
      appointment_id: appointmentId,
      status: 'received',
      payment_status: 'pending',
    };

    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .insert([orderPayload])
      .select()
      .single();

    if (orderError) throw new Error(orderError.message);

    if (items.length) {
      const { error: itemError } = await supabaseAdmin
        .from('order_items')
        .insert(items.map((item) => ({ ...item, order_id: order.id })));

      if (itemError) throw new Error(itemError.message);
    }

    if (referenceImages.length) {
      const uploads = await Promise.all(
        referenceImages.map((image) => uploadDataUrl('order-references', userId, image.dataUrl, 'reference'))
      );

      const { error: imageError } = await supabaseAdmin
        .from('order_reference_images')
        .insert(uploads.map((upload, index) => ({
          order_id: order.id,
          customer_id: userId,
          file_url: upload.url,
          file_path: upload.path,
          file_name: referenceImages[index].name || `Reference ${index + 1}`,
        })));

      if (imageError) throw new Error(imageError.message);
    }

    return this.getOrder(userId, order.id);
  },

  async getDefaultTailorId() {
    const { data } = await supabaseAdmin
      .from('profiles')
      .select('id')
      .eq('is_tailor', true)
      .eq('is_active', true)
      .limit(1)
      .maybeSingle();

    return data?.id || null;
  },
};

module.exports = customerService;
