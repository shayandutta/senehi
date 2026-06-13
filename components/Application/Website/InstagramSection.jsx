import React from 'react'
import { FaInstagram } from 'react-icons/fa'

const posts = [
    { id: 1, img: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=400&h=400&fit=crop&q=80', alt: 'Saree look 1' },
    { id: 2, img: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400&h=400&fit=crop&q=80', alt: 'Saree look 2' },
    { id: 3, img: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=400&h=400&fit=crop&q=80', alt: 'Saree look 3' },
    { id: 4, img: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=400&fit=crop&q=80', alt: 'Saree look 4' },
    { id: 5, img: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&h=400&fit=crop&q=80', alt: 'Saree look 5' },
    { id: 6, img: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=400&h=400&fit=crop&q=80', alt: 'Saree look 6' },
]

const InstagramSection = () => {
    return (
        <section className='py-16 bg-white'>
            <div className='text-center mb-8'>
                <div className='flex items-center justify-center gap-2 mb-2'>
                    <FaInstagram size={22} className='text-pink-500' />
                    <p className='text-xs font-bold tracking-widest text-gray-500 uppercase'>Follow Us</p>
                </div>
                <h2 className='text-3xl sm:text-4xl font-light'>
                    Our <span className='font-bold'>Instagram</span>
                </h2>
                <a
                    href='https://www.instagram.com/wearzofashion?igsh=bW41YzJ6Nm1ob3g0'
                    target='_blank'
                    rel='noopener noreferrer'
                    className='inline-block mt-2 text-sm text-pink-500 font-semibold hover:underline'
                >
                    @wearzofashion
                </a>
            </div>

            <div className='grid grid-cols-3 sm:grid-cols-6 gap-1'>
                {posts.map((post) => (
                    <a
                        key={post.id}
                        href='https://www.instagram.com/wearzofashion?igsh=bW41YzJ6Nm1ob3g0'
                        target='_blank'
                        rel='noopener noreferrer'
                        className='relative aspect-square overflow-hidden group block'
                    >
                        <img
                            src={post.img}
                            alt={post.alt}
                            className='w-full h-full object-cover group-hover:scale-110 transition-transform duration-500'
                        />
                        <div className='absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-center justify-center'>
                            <FaInstagram size={28} className='text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300' />
                        </div>
                    </a>
                ))}
            </div>

            <div className='text-center mt-8'>
                <a
                    href='https://www.instagram.com/wearzofashion?igsh=bW41YzJ6Nm1ob3g0'
                    target='_blank'
                    rel='noopener noreferrer'
                    className='inline-flex items-center gap-2 border-2 border-gray-900 text-gray-900 font-semibold px-8 py-3 rounded-full hover:bg-gray-900 hover:text-white transition-colors text-sm'
                >
                    <FaInstagram size={16} />
                    Follow on Instagram
                </a>
            </div>
        </section>
    )
}

export default InstagramSection
