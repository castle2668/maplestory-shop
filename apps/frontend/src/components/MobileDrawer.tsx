'use client'

import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import HomeIcon from '@mui/icons-material/Home'
import InventoryIcon from '@mui/icons-material/Inventory'
import LanguageIcon from '@mui/icons-material/Language'
import LoginIcon from '@mui/icons-material/Login'
import LogoutIcon from '@mui/icons-material/Logout'
import PersonIcon from '@mui/icons-material/Person'
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart'
import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import Collapse from '@mui/material/Collapse'
import Divider from '@mui/material/Divider'
import Drawer from '@mui/material/Drawer'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemText from '@mui/material/ListItemText'
import Stack from '@mui/material/Stack'
import { useTheme } from '@mui/material/styles'
import Typography from '@mui/material/Typography'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { useAuth } from '@/contexts/AuthContext'
import {
  LANGUAGE_NAMES,
  SUPPORTED_LANGUAGES,
  type SupportedLanguage,
} from '@/i18n'

interface MobileDrawerProps {
  open: boolean
  onClose: () => void
}

const MobileDrawer = ({ open, onClose }: MobileDrawerProps) => {
  const { t, i18n } = useTranslation()
  const pathname = usePathname()
  const theme = useTheme()
  const { user, isAuthenticated, logout } = useAuth()
  const [langOpen, setLangOpen] = useState(false)

  const currentLanguage = (i18n.language || 'zh-TW') as SupportedLanguage

  const navItems = [
    { href: '/', label: t('NAV.HOME'), icon: <HomeIcon /> },
    { href: '/category', label: t('NAV.PRODUCTS'), icon: <InventoryIcon /> },
    {
      href: '/customerOrder',
      label: t('NAV.CART'),
      icon: <ShoppingCartIcon />,
    },
  ]

  const handleLogout = () => {
    onClose()
    logout()
  }

  const handleLanguageChange = (lang: SupportedLanguage) => {
    i18n.changeLanguage(lang)
    setLangOpen(false)
  }

  return (
    <Drawer
      variant="temporary"
      open={open}
      onClose={onClose}
      ModalProps={{ keepMounted: true }}
      sx={{
        display: { xs: 'block', md: 'none' },
        '& .MuiDrawer-paper': { width: 240 },
      }}
    >
      <Box sx={{ textAlign: 'center' }}>
        {/* 用戶資訊 */}
        {isAuthenticated && user && (
          <>
            <Box sx={{ py: 2 }}>
              <Avatar
                src={user.image || undefined}
                sx={{
                  width: 48,
                  height: 48,
                  mx: 'auto',
                  mb: 1,
                  bgcolor: user.role === 'ADMIN' ? 'primary.main' : 'grey.500',
                }}
              >
                {user.name?.[0] || user.email?.[0]?.toUpperCase()}
              </Avatar>
              <Typography variant="subtitle1" fontWeight="bold">
                {user.name}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {user.email}
              </Typography>
            </Box>
            <Divider />
          </>
        )}

        <List>
          {navItems.map(item => (
            <ListItem key={item.href} disablePadding>
              <ListItemButton
                component={Link}
                href={item.href}
                onClick={onClose}
                sx={{
                  color:
                    pathname === item.href
                      ? theme.palette.primary.main
                      : 'inherit',
                  '&:hover': {
                    color: theme.palette.primary.main,
                  },
                }}
              >
                <Stack direction="row" spacing={1}>
                  {item.icon}
                  <ListItemText primary={item.label} />
                </Stack>
              </ListItemButton>
            </ListItem>
          ))}

          <Divider sx={{ my: 1 }} />

          {isAuthenticated ? (
            <>
              {user?.role === 'ADMIN' && (
                <ListItem disablePadding>
                  <ListItemButton
                    component={Link}
                    href="/admin/products"
                    onClick={onClose}
                  >
                    <Stack direction="row" spacing={1}>
                      <PersonIcon />
                      <ListItemText primary={t('NAV.ADMIN_PANEL')} />
                    </Stack>
                  </ListItemButton>
                </ListItem>
              )}
              <ListItem disablePadding>
                <ListItemButton onClick={handleLogout}>
                  <Stack direction="row" spacing={1}>
                    <LogoutIcon />
                    <ListItemText primary={t('NAV.LOGOUT')} />
                  </Stack>
                </ListItemButton>
              </ListItem>
            </>
          ) : (
            <ListItem disablePadding>
              <ListItemButton component={Link} href="/login" onClick={onClose}>
                <Stack direction="row" spacing={1}>
                  <LoginIcon />
                  <ListItemText primary={t('NAV.LOGIN')} />
                </Stack>
              </ListItemButton>
            </ListItem>
          )}

          <Divider sx={{ my: 1 }} />

          {/* 語言選擇 */}
          <ListItem disablePadding>
            <ListItemButton onClick={() => setLangOpen(!langOpen)}>
              <Stack
                direction="row"
                spacing={1}
                sx={{ flex: 1 }}
                alignItems="center"
              >
                <LanguageIcon />
                <ListItemText primary={LANGUAGE_NAMES[currentLanguage]} />
                <ExpandMoreIcon
                  sx={{
                    transform: langOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.2s',
                  }}
                />
              </Stack>
            </ListItemButton>
          </ListItem>
          <Collapse in={langOpen} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>
              {SUPPORTED_LANGUAGES.map(lang => (
                <ListItemButton
                  key={lang}
                  sx={{ pl: 4 }}
                  selected={currentLanguage === lang}
                  onClick={() => handleLanguageChange(lang)}
                >
                  <ListItemText primary={LANGUAGE_NAMES[lang]} />
                </ListItemButton>
              ))}
            </List>
          </Collapse>
        </List>
      </Box>
    </Drawer>
  )
}

export default MobileDrawer
