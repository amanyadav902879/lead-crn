import { connectDB } from '@/lib/mongodb';
import Lead from '@/lib/models/Lead';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    await connectDB();

    // MongoDB aggregation — status ke hisaab se count karo
    const stats = await Lead.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const total = await Lead.countDocuments();

    // Array ko object mein convert karo: [{_id: 'New', count: 5}] → {New: 5}
    const statusCounts = stats.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

    return NextResponse.json({ total, statusCounts });

  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}