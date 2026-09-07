import Image from 'next/image'
import React from 'react'
import usericon from '@/public/assets/images/user.png'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import { IoStar } from 'react-icons/io5'

dayjs.extend(relativeTime);
const ReviewList = ({ review }) => {
    return (
        <div className='flex gap-3 sm:gap-5'>
            <div className='w-9 sm:w-[60px] shrink-0'>
                <Image
                    src={review?.avatar?.url || usericon.src}
                    width={55}
                    height={55}
                    alt='user icon'
                    className='w-9 h-9 sm:w-[55px] sm:h-[55px] object-cover'
                />
            </div>
            <div className='flex-1 min-w-0'>
                <div>
                    <h4 className='text-sm sm:text-xl font-semibold'>{review?.title}</h4>
                    <p className='flex gap-1.5 sm:gap-2 items-center flex-wrap text-xs sm:text-base'>
                        <span className='font-medium'>{review?.reviewedBy}</span>
                        -
                        <span className='text-gray-500'>{dayjs(review?.createdAt).fromNow()}</span>
                        <span className='flex items-center text-[11px] sm:text-xs gap-1'>( {review.rating} <IoStar className='text-yellow-500 mb-1' />)</span>
                    </p>
                    <p className='mt-1.5 sm:mt-3 text-xs sm:text-base text-gray-600'>{review?.review}</p>
                </div>
            </div>
        </div>
    )
}

export default ReviewList