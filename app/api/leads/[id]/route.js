import { connectDB } from '@/lib/mongodb';
import Lead from '@/lib/models/Lead';
import { NextResponse } from 'next/server';

// PUT — lead update karo
export async function PUT(request, { params }) {
  try {
    await connectDB();
    const body = await request.json();
    
    const lead = await Lead.findByIdAndUpdate(
      params.id,
      body,
      { new: true, runValidators: true } // updated document return karo
    );

    if (!lead) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
    }

    return NextResponse.json(lead);

  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE — lead delete karo
export async function DELETE(request, { params }) {
  try {
    await connectDB();
    
    const lead = await Lead.findByIdAndDelete(params.id);

    if (!lead) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Lead deleted successfully' });

  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}