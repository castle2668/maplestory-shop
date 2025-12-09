'use client'

import CloseIcon from '@mui/icons-material/Close'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'

import { useGlobal } from '@/contexts/GlobalContext'

const AlertMessage = () => {
  const { state, removeMessage } = useGlobal()

  return (
    <Box
      sx={{
        position: 'fixed',
        width: '250px',
        top: '69px',
        left: '50%',
        marginLeft: '-125px',
        zIndex: 1400, // 比 MUI Dialog (1300) 更高，確保顯示在對話框上方
      }}
    >
      {state.messages.map(item => (
        <Alert
          key={item.timestamp}
          severity={
            item.status === 'danger'
              ? 'error'
              : item.status === 'warning'
                ? 'warning'
                : item.status === 'info'
                  ? 'info'
                  : 'success'
          }
          action={
            <IconButton
              aria-label="close"
              color="inherit"
              size="small"
              onClick={() => removeMessage(item.timestamp)}
            >
              <CloseIcon fontSize="inherit" />
            </IconButton>
          }
          sx={{ mb: 1 }}
        >
          {item.message}
        </Alert>
      ))}
    </Box>
  )
}

export default AlertMessage
