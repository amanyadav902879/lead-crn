import { connectDB } from '@/lib/mongodb';
import Lead from '@/lib/models/Lead';
import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    await connectDB();
    
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query) {
      return NextResponse.json([]);
    }

    // Regex se name, email, company mein search karo (case-insensitive)
    const leads = await Lead.find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } },
        { company: { $regex: query, $options: 'i' } },
      ]
    }).limit(20);

    return NextResponse.json(leads);

  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}