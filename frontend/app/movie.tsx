import React from 'react'
import Nav from './components/nav'
import Footer from './components/footer'

const movie = () => {
  return (
    <div>
        <Nav />

        <div className='flex flex-col items-center p-6'>
            <div className='text-3xl mb-6'>Choose your seat</div>
            <div className='flex'>
                <span className='py-4 text-2xl px-6 border border-slate-800'>1</span>
                <span className='py-4 text-2xl px-6 border border-slate-800 bg-red-300/70'>2</span>
                <span className='py-4 text-2xl px-6 border border-slate-800'>3</span>
                <span className='py-4 text-2xl px-6 border border-slate-800'>4</span>
                <span className='py-4 text-2xl px-6 border border-slate-800'>5</span>
                <span className='py-4 text-2xl px-6 border border-slate-800'>6</span>
            </div>
            <div className='flex'>
                <span className='py-4 text-2xl px-6 border border-slate-800'>1</span>
                <span className='py-4 text-2xl px-6 border border-slate-800'>2</span>
                <span className='py-4 text-2xl px-6 border border-slate-800'>3</span>
                <span className='py-4 text-2xl px-6 border border-slate-800'>4</span>
                <span className='py-4 text-2xl px-6 border border-slate-800'>5</span>
                <span className='py-4 text-2xl px-6 border border-slate-800'>6</span>
            </div>
            <div className='flex'>
                <span className='py-4 text-2xl px-6 border border-slate-800'>1</span>
                <span className='py-4 text-2xl px-6 border border-slate-800'>2</span>
                <span className='py-4 text-2xl px-6 border border-slate-800'>3</span>
                <span className='py-4 text-2xl px-6 border border-slate-800'>4</span>
                <span className='py-4 text-2xl px-6 border border-slate-800'>5</span>
                <span className='py-4 text-2xl px-6 border border-slate-800'>6</span>
            </div>
            <div className='flex'>
                <span className='py-4 text-2xl px-6 border border-slate-800'>1</span>
                <span className='py-4 text-2xl px-6 border border-slate-800'>2</span>
                <span className='py-4 text-2xl px-6 border border-slate-800'>3</span>
                <span className='py-4 text-2xl px-6 border border-slate-800'>4</span>
                <span className='py-4 text-2xl px-6 border border-slate-800'>5</span>
                <span className='py-4 text-2xl px-6 border border-slate-800'>6</span>
            </div>
            <div className='flex'>
                <span className='py-4 text-2xl px-6 border border-slate-800'>1</span>
                <span className='py-4 text-2xl px-6 border border-slate-800'>2</span>
                <span className='py-4 text-2xl px-6 border border-slate-800'>3</span>
                <span className='py-4 text-2xl px-6 border border-slate-800'>4</span>
                <span className='py-4 text-2xl px-6 border border-slate-800'>5</span>
                <span className='py-4 text-2xl px-6 border border-slate-800'>6</span>
            </div>
        <button className='p-3 bg-slate-800 rounded hover:bg-slate-900 mt-6'>Book your ticket!</button>
        </div>


        <Footer/>
    </div>
  )
}

export default movie